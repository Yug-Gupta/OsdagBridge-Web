/**
 * mockOutputData.ts
 *
 * Sample design results for the web Output Dock. Valid steel selections reuse one summary.
 * Desktop reference: ui/docks/output_dock.py (OutputDock.refresh_loadcase_dropdowns) for load case choices.
 */

import type { DeckReinforcementRow } from '../types/outputDialogs';

export interface DesignCheckItem {
  id: string;
  name: string;
  formula: string;
  demand: number;
  capacity: number;
  unit: string;
  dcr: number; // percentage (0 - 150)
  status: 'PASS' | 'FAIL';
}

export interface StiffenerRow {
  type: string;
  grade: string;
  thickness: number | string;
  width: number | string;
  spacing: number | string;
}

export interface RebarRow {
  position: string;
  yieldStrength: number;
  diameter: number;
  spacing: number;
  clearCover: number;
  area: number;
}

export interface TransverseMemberCheckRow {
  member: string;
  forceType: string;
  force: number;
  section: string;
  connection: string;
  slenderness: number | string;
  capacity: number;
  ur: number;
  status: 'PASS' | 'FAIL';
}

export const mockMemberIds: string[] = ['G1', 'G2', 'G3', 'G4'];

export const mockRawLoadCases: string[] = [
  'BASIC_1: 1.35DL + 1.75DW + 1.50LL',
  'BASIC_2: 1.35DL + 1.75DW + 1.50WL',
  'BASIC_3: 1.35DL + 1.75DW + 1.50TL',
  'BASIC_4: 1.00DL + 1.00DW + 1.50LL',
  'BASIC_5: 1.00DL + 1.00DW + 1.50WL',
  'BASIC_6: 1.00DL + 1.00DW + 1.50TL',
  'SEISMIC_1: 1.35DL + 1.75DW + 1.50EL',
  'SEISMIC_2: 1.35DL + 1.75DW + 0.75EL',
  'SEISMIC_3: 1.00DL + 1.00DW + 1.50EL',
  'SEISMIC_4: 1.00DL + 1.00DW + 0.75EL',
  'SLS_RARE_1: 1.00DL + 1.20DW + 1.00LL',
  'SLS_RARE_2: 1.00DL + 1.20DW + 1.00WL',
  'SLS_FREQUENT_1: 1.00DL + 1.00DW + 0.75LL',
  'SLS_QUASI_PERMANENT_1: 1.00DL + 1.00DW',
  'Dead Load (Self Weight)',
  'Wearing Course Load',
  'Live Load (Class 70R Wheeled)',
  'Live Load (Class A Train)',
  // Position-specific results are excluded from the load case selectors.
  'Class 70R Wheeled at global position 12.5m',
  'Class A Train at global position 24.0m',
];

export const mockDcrValues: Record<string, number> = {
  // Dotted result keys accompany the aliases used by the dock widgets.
  'util.flexure': 73.7,
  'util.shear': 68.0,
  'util.interaction': 81.2,
  'util.ltb': 77.1,
  'util.long_trans_shear': 59.8,
  'util.fatigue': 47.2,
  'util.stress_limitation': 77.7,
  'util.deflection_crack': 63.7,
  // CamelCase aliases used by frontend PercentBarWidget bindings
  flexure: 73.7,
  shear: 68.0,
  interaction: 81.2,
  ltb: 77.1,
  longTransShear: 59.8,
  fatigue: 47.2,
  stressLimitation: 77.7,
  deflection: 63.7,
};

export const mockSteelDesignData = {
  dimensionalDetails: {
    gradeOfMaterial: 'E 350A',
    type: 'Welded',
    sectionDesignation: '1670 x 510 x 22 x 590 x 25',
    sectionClass: 'Slender',
    totalDepth: 1670.0,
    webThickness: 10.0,
    topFlangeWidth: 510.0,
    topFlangeThickness: 22.0,
    bottomFlangeWidth: 590.0,
    bottomFlangeThickness: 25.0,
    torsionalRestraint: 'Fully Restrained',
    warpingRestraint: 'Both Flanges Restrained',
  },
  sectionProperties: {
    mass: '3.02e+02',
    sectionalArea: '3.85e-02',
    iz: '1.99e-02',
    zz: '2.18e-02',
    zy: '2.22e-03',
    zpz: '2.58e-02',
    zpy: '3.55e-03',
    it: '4.84e-06',
    iw: '4.09e-04',
    // Retain legacy aliases for backwards compatibility
    iy: '2.84e-04',
    rz: '7.18e-01',
    ry: '8.59e-02',
  },
  shearConnectorDetails: {
    materialYieldStrength: 385.0,
    materialUltimateStrength: 495.0,
    diameter: 20.0,
    height: 100.0,
    transverseSpacing: 100,
    studsPerSection: 2,
    longitudinalSpacing: 364.54,
  },
  stiffeners: [
    { type: 'Intermediate', grade: 'E 350A', thickness: 10, width: 250, spacing: 2435 },
    { type: 'Longitudinal', grade: 'NA', thickness: 'NA', width: 'NA', spacing: 'NA' },
    { type: 'Bearing', grade: 'E 350A', thickness: 10, width: 250, spacing: 100 },
  ] as StiffenerRow[],
  stiffenerPreview: {
    memberLabel: 'G1M1',
    bearingStiffenerCount: 4,
    intermediateStiffenerCount: 11,
    shearStudCount: 40,
  },
  girderDetails: {
    grade_of_material: 'E 350A',
    section_type: 'Welded',
    section_designation: '1670 x 510 x 22 x 590 x 25',
    section_class: 'Slender',
    total_depth: 1670.0,
    web_thickness: 10.0,
    top_flange_width: 510.0,
    top_flange_thickness: 22.0,
    bottom_flange_width: 590.0,
    bottom_flange_thickness: 25.0,
    torsional_restraint: 'Fully Restrained',
    warping_restraint: 'Both Flanges Restrained',
    web_type: 'Stiffened Web',
    effective_slab_width: 2100,
    shear_material_yield_strength: 385.0,
    shear_material_ultimate_strength: 495.0,
    shear_diameter: 20.0,
    shear_height: 100.0,
    shear_transverse_spacing: 100,
    shear_studs_per_section: 2,
    shear_longitudinal_spacing: 364.54,
    mass: 302.0,
    area: 0.0385,
    iz: 0.0199,
    iv: 0.000284,
    rz: 0.718,
    rv: 0.0859,
    zz: 0.0218,
    zv: 0.00222,
    zuz: 0.0258,
    zuv: 0.00355,
    it: 0.00000484,
    iw: 0.000409,
  },
  designChecks: [
    {
      id: 'flexure',
      name: 'Strength Limit State (Flexure)',
      formula: 'Mu ≤ Md = Mp (IRC 24 Annex I)',
      demand: 5240.5,
      capacity: 7110.0,
      unit: 'kNm',
      dcr: 73.7,
      status: 'PASS',
    },
    {
      id: 'shear_long_trans',
      name: 'Resistance to Longitudinal Shear',
      formula: 'VL ≤ n · Qu / s',
      demand: 185.4,
      capacity: 310.0,
      unit: 'N/mm',
      dcr: 59.8,
      status: 'PASS',
    },
    {
      id: 'shear',
      name: 'Strength Limit State (Shear)',
      formula: 'Vu ≤ Vd = Av · fy / (√3 · γm0)',
      demand: 1380.0,
      capacity: 2030.0,
      unit: 'kN',
      dcr: 68.0,
      status: 'PASS',
    },
    {
      id: 'fatigue',
      name: 'Resistance to Fatigue',
      formula: 'Δσ ≤ Δσ_allowable',
      demand: 42.5,
      capacity: 90.0,
      unit: 'MPa',
      dcr: 47.2,
      status: 'PASS',
    },
    {
      id: 'interaction',
      name: 'Interaction',
      formula: '(Mu / Md) + (Vu / Vd) ≤ 1.0',
      demand: 0.812,
      capacity: 1.0,
      unit: '',
      dcr: 81.2,
      status: 'PASS',
    },
    {
      id: 'stress',
      name: 'Stress Limitation',
      formula: 'σ_actual ≤ 0.75 · fy',
      demand: 272.0,
      capacity: 350.0,
      unit: 'MPa',
      dcr: 77.7,
      status: 'PASS',
    },
    {
      id: 'ltb',
      name: 'Lateral Torsional Buckling',
      formula: 'Mu ≤ Mb',
      demand: 5240.5,
      capacity: 6795.0,
      unit: 'kNm',
      dcr: 77.1,
      status: 'PASS',
    },
    {
      id: 'deflection',
      name: 'Deflection',
      formula: 'δ_live ≤ L / 800',
      demand: 38.2,
      capacity: 60.0,
      unit: 'mm',
      dcr: 63.7,
      status: 'PASS',
    },
  ] as DesignCheckItem[],
  analysisResults: {
    supportReactions: { ra: 39.97, rb: 29.38 },
    maxValues: {
      tx: 0.0, my: 0.0, mz: 239.24,
      fx: 0.0, vy: -39.97, vz: 0.0,
      dx: 0.0, dy: -5.64, dz: 0.0,
    },
    diagrams: {
      spanLength: 30.0,
      maxMoment: 239.24,
      maxShear: 39.97,
      maxDeflection: -5.64,
      reactionLoad: 40.0,
    },
  },
  analysisPlotData: {
    // Both secondary axes are unloaded in this sample.
    minor: [0, 30].map(x => ({ x, bmd: 0, sfd: 0, deflection: 0 })),
    axial: [0, 30].map(x => ({ x, bmd: 0, sfd: 0, deflection: 0 })),
    major: [
      { x: 0,     bmd: 0,      sfd:  39.97, deflection:  0    },
      { x: 3.75,  bmd: 149.9,  sfd:  29.98, deflection: -1.41 },
      { x: 7.5,   bmd: 224.8,  sfd:  19.99, deflection: -2.82 },
      { x: 11.25, bmd: 234.6,  sfd:  10.0,  deflection: -4.23 },
      { x: 15.0,  bmd: 239.24, sfd:   0.0,  deflection: -5.64 },
      { x: 18.75, bmd: 234.6,  sfd: -10.0,  deflection: -4.23 },
      { x: 22.5,  bmd: 224.8,  sfd: -19.99, deflection: -2.82 },
      { x: 26.25, bmd: 149.9,  sfd: -29.98, deflection: -1.41 },
      { x: 30.0,  bmd: 0,      sfd: -39.97, deflection:  0    },
    ],
  },
};

export const mockTransverseDesignData = {
  crossbracing: {
    girder: 'G1-G2',
    loadCombination: 'Envelope',
    schematicLabel: 'B1M1 - B1M9',
    inputs: {
      design: 'Cross Bracing',
      no_of_cb: 9,
      bracing_type: 'X-Bracing',
      connection_type: 'Bolted',
      bracing_section_type: 'Double Angle (Long Leg)',
      bracing_section_designation: 'IS 100 x 100 x 10',
      top_chord_enabled: true,
      top_chord_section_type: 'Double Angle (Long Leg)',
      top_chord_section_designation: 'IS 100 x 100 x 10',
      bottom_chord_enabled: true,
      bottom_chord_section_type: 'Double Angle (Long Leg)',
      bottom_chord_section_designation: 'IS 100 x 100 x 10',
      spacing: '3.000 m',
    },
    sectionProps: {
      dimensions: { t: 10, H: 100, W: 200 },
      geo: { L: 0.1, H: 0.1, B: 0.01, tw: 0.01, tf: 0.01, rz: 3.07 },
      props: { M: 15.04, A: 19.1, Iz: 180, Iv: 74.3, rv: 1.97 },
      moduli: { Zz: 25.3, Zv: 25.3, Zuz: 45.4, Zuv: 45.5 },
    },
    results: [
      { member: 'B1M1', forceType: 'Diagonal (Tension)', force: 20.109, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 88.6, capacity: 526.09, ur: 0.040, status: 'PASS' },
      { member: 'B1M1', forceType: 'Diagonal (Compression)', force: 22.905, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 57.6, capacity: 328.45, ur: 0.400, status: 'PASS' },
      { member: 'B1M1', forceType: 'Top Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'B1M1', forceType: 'Top Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'B1M1', forceType: 'Bottom Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'B1M1', forceType: 'Bottom Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'B1M2', forceType: 'Diagonal (Tension)', force: 20.109, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 88.6, capacity: 526.09, ur: 0.040, status: 'PASS' },
      { member: 'B1M2', forceType: 'Diagonal (Compression)', force: 22.905, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 57.6, capacity: 328.45, ur: 0.400, status: 'PASS' },
      { member: 'B1M2', forceType: 'Top Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'B1M2', forceType: 'Top Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'B1M2', forceType: 'Bottom Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'B1M2', forceType: 'Bottom Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
    ] as TransverseMemberCheckRow[],
  },
  endDiaphragm: {
    girder: 'G1-G2',
    loadCombination: 'Envelope',
    schematicLabel: 'E1M1 - E1M2',
    inputs: {
      design: 'End Diaphragm',
      type: 'Cross Bracing',
      no_of_ed: 2,
      connection_type: 'Bolted',
      bracing_type: 'X-Bracing',
      bracing_section_type: 'Double Angle (Long Leg)',
      bracing_section_designation: 'IS 100 x 100 x 10',
      top_chord_enabled: true,
      top_chord_section_type: 'Double Angle (Long Leg)',
      top_chord_section_designation: 'IS 100 x 100 x 10',
      bottom_chord_enabled: true,
      bottom_chord_section_type: 'Double Angle (Long Leg)',
      bottom_chord_section_designation: 'IS 100 x 100 x 10',
    },
    sectionProps: {
      dimensions: { t: 10, H: 100, W: 200 },
      geo: { L: 0.1, H: 0.1, B: 0.01, tw: 0.01, tf: 0.01, rz: 3.07 },
      props: { M: 15.04, A: 19.1, Iz: 180, Iv: 74.3, rv: 1.97 },
      moduli: { Zz: 25.3, Zv: 25.3, Zuz: 45.4, Zuv: 45.5 },
    },
    results: [
      { member: 'E1M1', forceType: 'Diagonal (Tension)', force: 20.109, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 88.6, capacity: 526.09, ur: 0.040, status: 'PASS' },
      { member: 'E1M1', forceType: 'Diagonal (Compression)', force: 22.905, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 57.6, capacity: 328.45, ur: 0.400, status: 'PASS' },
      { member: 'E1M1', forceType: 'Top Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'E1M1', forceType: 'Top Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'E1M1', forceType: 'Bottom Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'E1M1', forceType: 'Bottom Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'E1M2', forceType: 'Diagonal (Tension)', force: 20.109, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 88.6, capacity: 526.09, ur: 0.040, status: 'PASS' },
      { member: 'E1M2', forceType: 'Diagonal (Compression)', force: 22.905, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 57.6, capacity: 328.45, ur: 0.400, status: 'PASS' },
      { member: 'E1M2', forceType: 'Top Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'E1M2', forceType: 'Top Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
      { member: 'E1M2', forceType: 'Bottom Chord (Tension)', force: 16.122, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 71.0, capacity: 526.09, ur: 0.030, status: 'PASS' },
      { member: 'E1M2', forceType: 'Bottom Chord (Compression)', force: 18.365, section: 'IS 100 x 100 x 10', connection: 'Bolted', slenderness: 46.2, capacity: 361.18, ur: 0.330, status: 'PASS' },
    ] as TransverseMemberCheckRow[],
  },
};

export const mockDeckDesignCheckText = `IRC 6:2017 Deck Slab Design Summary
====================================================

Governing vehicle      : Class70R(W)
Impact factor (IF)     : 1.100  [IRC 6:2017 Cl.208]
  (1 + 0.100 for span 30.0 m)
γDL  [Table B.2]      : 1.35
γLL  [Table B.2]      : 1.5

Effective span (S)     : 2.180 m  (girder c/c)
Deck thickness         : 250 mm
Concrete               : M40  (fck = 40 MPa, fctm = 3.0 MPa)
Reinforcement          : Fe 500  (fy = 500 MPa)

Cover Adequacy  [IRC 112:2020 Table 14.2 — 100-yr service life]
----------------------------------------
  Concrete grade        : M40  → Exposure: Very Severe
  Recommended min cover : 50 mm
  Top cover provided    : 50 mm  → OK
  Bottom cover provided : 50 mm  → OK

Interior Span Loads
----------------------------------------
  Dead load (wDL)     : 6.13 kN/m²
  Max wheel load (P)   : 83.4 kN  [IRC 6:2017 Cl.204]
  Cross-bracing spacing : 3.000 m  (b/lo = 1.38)
  Effective width be : 1.741 m  [IRC 112:2020 Eq. B3.1, αe = 2.46]

Interior Span Design Moments
----------------------------------------
  MDL                : 2.914 kNm/m
  MLL (unfactored)    : 26.100 kNm/m
  MULS (sagging)      : 46.998 kNm/m
  MULS (hogging, 75%) : 35.249 kNm/m

Bottom (Sagging) Reinforcement
----------------------------------------
  Effective depth d    : 194.0 mm
  As required          : 611 mm²/m
  Provided             : Ø12 @ 175 mm c/c  →  646 mm²/m
  Moment capacity Mu  : 52.234 kNm/m
  Status               : PASS

Top (Hogging) Reinforcement
----------------------------------------
  Effective depth d    : 194.0 mm
  As required          : 488 mm²/m
  Provided             : Ø12 @ 230 mm c/c  →  492 mm²/m
  Moment capacity Mu   : 40.162 kNm/m
  Status               : PASS

Longitudinal (Distribution) Reinforcement  [IRC 112:2020 Cl.16.6.1]
----------------------------------------
  20% of Asbot        : 129 mm²/m
  As required          : 303 mm²/m
  Provided             : Ø12 @ 300 mm c/c  →  377 mm²/m

Deck Overhang Design
----------------------------------------
  Overhang length Loh : 1090 mm  (1.090 m)
  Edge clearance f      : 0.150 m  [IRC 6:2017 Table 3]
  Railing DL load       : 1.472 kN/m  [IRC 6:2017 Cl.206.5]
  Crash barrier moment  : 7.50 kNm/m  [IRC 6:2017 Cl.206.4]
  Wheel arm from root   : 0.940 m
  MDL (overhang)       : 5.246 kNm/m  (slab 3.642 + railing 1.604)
  MLL (overhang)       : 51.297 kNm/m
  MULS (overhang)      : 102.973 kNm/m

Overhang Top Reinforcement
----------------------------------------
  Effective depth d     : 194.0 mm
  As required           : 1415 mm²/m
  Provided              : Ø12 @ 75 mm c/c  →  1508 mm²/m
  Moment capacity Mu    : 114.707 kNm/m
  Status                : PASS

====================================================
Shear Checks  (IRC 112:2020)
====================================================

One-Way Shear — Interior Span  [Cl.10.3.2]
----------------------------------------
  VDL at support         : 6.683 kN/m
  VLL at support         : 47.889 kN/m
  VULS          : 88.040 kN/m
  VRD,c (no links)        : 107.582 kN/m  → PASS

Punching Shear — Interior Span  [Cl.10.4]
----------------------------------------
  Effective contact c1    : 400 mm  (transverse, incl. WC dispersion)
  Effective contact c2    : 250 mm  (longitudinal, incl. WC dispersion)
  Control perimeter u1    : 3738 mm  (at 2d = 388 mm)
  vED                    : 0.1897 MPa
  vRD,c                   : 0.5545 MPa  → PASS

Shear Check — Overhang  [IRC 112:2020 Cl.10.3.2]
----------------------------------------
  VULS (one-way) at root : 101.051 kN/m
  VRD,c (no links)        : 134.464 kN/m  → PASS

Punching Shear — Overhang  [IRC 112:2020 Cl.10.4]
----------------------------------------
  Control perimeter u1    : 3738 mm  (at 2d = 388 mm)
  vED                    : 0.1897 MPa
  vRD,c                   : 0.6931 MPa  → PASS

====================================================
SLS Checks  (IRC 112:2020)
====================================================

Stress Check — Bottom (Sagging)  [Cl.12.2.1]
----------------------------------------
  MSLS,char (sagging)  : 31.624 kNm/m  (γDL=1.0, γLL=1.0)
  Neutral axis depth x  : 189.4 mm
  Concrete σc         : 2.55 MPa  ≤ 19.2 MPa  → PASS
  Steel σs            : 373.93 MPa  ≤ 400.0 MPa  → PASS

Stress Check — Top (Hogging)  [Cl.12.2.1]
----------------------------------------
  MSLS,char (hogging)  : 23.718 kNm/m  (γDL=1.0, γLL=1.0)
  Concrete σc           : 1.92 MPa  ≤ 19.2 MPa  → PASS
  Steel σs              : 367.32 MPa  ≤ 400.0 MPa  → PASS

Crack Width Check — Bottom (Sagging)  [Cl.12.3.4]
----------------------------------------
  MSLS,freq (sagging)  : 24.446 kNm/m  (γDL=1.0, γLL=0.75)
  Steel stress σs       : 289.06 MPa
  ρp,eff               : 0.03200
  Crack spacing Sr,max  : 233.7 mm
  Strain diff εsm−εcm  : 8.672e-04
  Crack width wk      : 0.2027 mm  ≤ 0.3 mm  → PASS

Crack Width Check — Top (Hogging)  [Cl.12.3.4]
----------------------------------------
  MSLS,freq (hogging)  : 18.335 kNm/m  (γDL=1.0, γLL=0.75)
  Steel stress σs       : 283.95 MPa
  ρp,eff              : 0.02382
  Crack spacing Sr,max   : 255.6 mm
  Strain diff εsm−εcm  : 8.519e-04
  Crack width wk      : 0.2178 mm  ≤ 0.3 mm  → PASS

Overhang SLS Stress Check  [IRC 112:2020 Cl.12.2.1]
----------------------------------------
  MSLS,char (overhang) : 69.173 kNm/m  (γ_DL=1.0, γ_LL=1.0)
  Concrete σc          : 5.54 MPa  ≤ 19.2 MPa  → PASS
  Steel σs              : 352.84 MPa  ≤ 400.0 MPa  → PASS

Overhang Crack Width Check  [IRC 112:2020 Cl.12.3.4]
----------------------------------------
  MSLS,freq (overhang) : 53.191 kNm/m  (γ_DL=1.0, γ_LL=0.75)
  Steel stress σs      : 271.32 MPa
  ρp,eff                : 0.07798
  Crack spacing Sr,max : 196.2 mm
  Strain diff εsm − εcm  : 8.140e-04
  Crack width wk       : 0.1597 mm  ≤ 0.3 mm  → PASS`;

export const mockDeckDesignData = {
  properties: {
    reinforcementYield: 500,
    deck_grade: 'M40',
    deck_thickness: 250,
    deck_overhang: 1090,
  },
  // One row per face and zone, in the desktop reinforcement schedule order.
  reinforcement: [
    { id: 'bottom', direction: 'Transverse', zone: 'Full slab', face: 'Bottom', diameter: 12, spacing: 175, area: 646, requiredArea: 611, clearCover: 50, effectiveDepth: 194, yieldStrength: 500 },
    { id: 'top', direction: 'Transverse', zone: 'Interior', face: 'Top', diameter: 12, spacing: 230, area: 492, requiredArea: 488, clearCover: 50, effectiveDepth: 194, yieldStrength: 500 },
    { id: 'overhang', direction: 'Transverse', zone: 'Overhang', face: 'Top', diameter: 12, spacing: 75, area: 1508, requiredArea: 1415, clearCover: 50, effectiveDepth: 194, yieldStrength: 500 },
    { id: 'longitudinalBottom', direction: 'Longitudinal', zone: 'Full slab', face: 'Bottom', diameter: 12, spacing: 300, area: 377, requiredArea: 303, clearCover: 50, effectiveDepth: 182, yieldStrength: 500 },
    { id: 'longitudinal', direction: 'Longitudinal', zone: 'Full slab', face: 'Top', diameter: 12, spacing: 300, area: 377, requiredArea: 303, clearCover: 50, effectiveDepth: 182, yieldStrength: 500 },
  ] satisfies DeckReinforcementRow[],
  utilizations: [
    { key: 'ur_bot_uls', percent: 90 },
    { key: 'ur_top_uls', percent: 88 },
    { key: 'ur_bot_shear', percent: 82 },
    { key: 'ur_bot_punch', percent: 34 },
    { key: 'ur_oh_uls', percent: 90 },
    { key: 'ur_oh_shear', percent: 75 },
    { key: 'ur_oh_punch', percent: 27 },
    { key: 'ur_bot_sls_c', percent: 13 },
    { key: 'ur_bot_sls_s', percent: 94 },
    { key: 'ur_top_sls_c', percent: 10 },
    { key: 'ur_top_sls_s', percent: 92 },
    { key: 'ur_bot_crack', percent: 68 },
    { key: 'ur_top_crack', percent: 73 },
    { key: 'ur_oh_sls_c', percent: 29 },
    { key: 'ur_oh_sls_s', percent: 88 },
    { key: 'ur_oh_crack', percent: 53 },
    { key: 'ur_composite_trans_shear', percent: 12 },
    { key: 'ur_composite_crack', percent: 99 },
    { key: 'ur_composite_conc_stress', percent: 17 },
    { key: 'ur_composite_rebar_stress', percent: 5 },
  ],
  designCheckText: mockDeckDesignCheckText,
};

// ─── Generate Results Table Hierarchy & Mock Data ─────────────────────────────

export interface ResultsTableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface ResultsTreeNode {
  id: string;
  label: string;
  children?: ResultsTreeNode[];
  tableData?: ResultsTableData;
}

export const mockResultsTreeData: ResultsTreeNode[] = [
  {
    id: 'model_definition',
    label: 'Model Definition',
    children: [
      {
        id: 'bridge_configuration',
        label: 'Bridge Configuration',
        children: [
          {
            id: 'bridge_config_summary',
            label: 'Bridge Configuration Summary',
            tableData: {
              headers: ['Parameter', 'Value', 'Unit', 'Remarks'],
              rows: [
                ['Structure Type', 'Steel-Concrete Composite I-Girder', '-', 'IRC 112:2020'],
                ['Bridge Span', '30.000', 'm', 'Effective C/C Bearings'],
                ['Carriageway Width', '7.500', 'm', '2-Lane Carriageway'],
                ['Number of Girders', '5', 'nos', 'Spacing 2.180 m'],
                ['Deck Slab Thickness', '250', 'mm', 'Grade M40'],
                ['Wearing Coat Thickness', '75', 'mm', 'Bituminous'],
              ],
            },
          },
          {
            id: 'material_props_steel',
            label: 'Material Properties - Steel',
            tableData: {
              headers: ['Component', 'Grade', 'fy (MPa)', 'fu (MPa)', 'E (GPa)', 'Poisson Ratio'],
              rows: [
                ['Girder Top Flange', 'E 350A', '350', '490', '200', '0.30'],
                ['Girder Web Plate', 'E 350A', '350', '490', '200', '0.30'],
                ['Girder Bottom Flange', 'E 350A', '350', '490', '200', '0.30'],
                ['Cross Bracing Angle', 'E 350A', '350', '490', '200', '0.30'],
                ['Stiffener Plates', 'E 350A', '350', '490', '200', '0.30'],
              ],
            },
          },
          {
            id: 'material_props_concrete',
            label: 'Material Properties - Concrete',
            tableData: {
              headers: ['Component', 'Grade', 'fck (MPa)', 'fctm (MPa)', 'Ecm (GPa)', 'Modular Ratio (m)'],
              rows: [
                ['Deck Slab', 'M40', '40.0', '3.5', '31.6', '6.33'],
                ['Cross Diaphragms', 'M40', '40.0', '3.5', '31.6', '6.33'],
                ['Crash Barrier', 'M40', '40.0', '3.5', '31.6', '6.33'],
              ],
            },
          },
        ],
      },
      {
        id: 'load_definitions',
        label: 'Load Definitions',
        children: [
          {
            id: 'perm_load_summary',
            label: 'Permanent Load Summary',
            tableData: {
              headers: ['Load Category', 'Component', 'Magnitude', 'Unit', 'γ_ULS', 'γ_SLS'],
              rows: [
                ['Self Weight (DL)', 'Steel Girder', '4.25', 'kN/m', '1.35', '1.00'],
                ['Self Weight (DL)', 'Concrete Deck', '16.35', 'kN/m', '1.35', '1.00'],
                ['Superimposed DL', 'Wearing Course', '4.13', 'kN/m', '1.75', '1.20'],
                ['Superimposed DL', 'Crash Barriers / Railings', '3.08', 'kN/m', '1.35', '1.00'],
              ],
            },
          },
          {
            id: 'live_load_defs',
            label: 'Live Load Definitions',
            tableData: {
              headers: ['Vehicle Class', 'Axle Load (kN)', 'Track Width (m)', 'Impact Factor', 'Centrifugal Force'],
              rows: [
                ['Class 70R Wheeled', '1000.0', '2.79', '1.100', 'No'],
                ['Class 70R Tracked', '700.0', '2.90', '1.100', 'No'],
                ['Class A Train (1)', '554.0', '2.30', '1.100', 'No'],
                ['Class A Train (2)', '554.0', '2.30', '1.100', 'No'],
              ],
            },
          },
          {
            id: 'wind_load_params',
            label: 'Wind Load Parameters',
            tableData: {
              headers: ['Parameter', 'Value', 'Unit', 'Code Reference'],
              rows: [
                ['Basic Wind Speed (Vb)', '44.0', 'm/s', 'IRC 6:2017 Cl.209'],
                ['Terrain Category', '2', '-', 'Open Terrain'],
                ['Design Wind Pressure (Pz)', '1.42', 'kN/m²', 'Transverse'],
                ['Vertical Wind Lift', '0.75', 'kN/m²', 'Upward/Downward'],
              ],
            },
          },
          {
            id: 'seismic_load_params',
            label: 'Seismic Load Parameters',
            tableData: {
              headers: ['Parameter', 'Value', 'Unit', 'Code Reference'],
              rows: [
                ['Seismic Zone', 'Zone IV', '-', 'IRC 6:2017 Table B.1'],
                ['Zone Factor (Z)', '0.24', '-', 'IRC 6:2017'],
                ['Importance Factor (I)', '1.2', '-', 'Major Bridge'],
                ['Response Reduction (R)', '3.0', '-', 'Steel Bridge'],
                ['Horiz. Seismic Coeff (Ah)', '0.096', '-', 'Elastic Response'],
              ],
            },
          },
          {
            id: 'temp_load_params',
            label: 'Temperature Load Parameters',
            tableData: {
              headers: ['Parameter', 'Min Temp (°C)', 'Max Temp (°C)', 'Range (°C)', 'Diff. Gradient (°C)'],
              rows: [
                ['Bridge Deck Uniform', '10.0', '45.0', '35.0', 'Non-Linear'],
                ['Temperature Rise', '-', '-', '+20.0', '+17.8 top'],
                ['Temperature Fall', '-', '-', '-15.0', '-8.2 bottom'],
              ],
            },
          },
          {
            id: 'load_combinations',
            label: 'Load Combinations',
            tableData: {
              headers: ['Combination ID', 'Description', 'Limit State', 'Equation'],
              rows: [
                ['BASIC_1', '1.35 DL + 1.75 DW + 1.50 LL', 'ULS Strength', 'Cl. 202 Table B.2'],
                ['BASIC_2', '1.35 DL + 1.75 DW + 1.50 WL', 'ULS Strength', 'Cl. 202 Table B.2'],
                ['BASIC_3', '1.35 DL + 1.75 DW + 1.50 TL', 'ULS Strength', 'Cl. 202 Table B.2'],
                ['SLS_RARE_1', '1.00 DL + 1.20 DW + 1.00 LL', 'SLS Rare', 'Cl. 202 Table B.3'],
                ['SLS_FREQ_1', '1.00 DL + 1.00 DW + 0.75 LL', 'SLS Frequent', 'Cl. 202 Table B.3'],
              ],
            },
          },
        ],
      },
      {
        id: 'member_definitions',
        label: 'Member Definitions',
        children: [
          {
            id: 'girder_section_props',
            label: 'Girder Section Properties',
            tableData: {
              headers: ['Girder ID', 'Designation', 'Total Depth (mm)', 'Top Flange (mm)', 'Web (mm)', 'Bottom Flange (mm)', 'Weight (kg/m)'],
              rows: [
                ['Girder 1', '1670 x 510 x 22 x 590 x 25', '1670.0', '510 x 22', '1623 x 10', '590 x 25', '302.4'],
                ['Girder 2', '1670 x 510 x 22 x 590 x 25', '1670.0', '510 x 22', '1623 x 10', '590 x 25', '302.4'],
                ['Girder 3', '1670 x 510 x 22 x 590 x 25', '1670.0', '510 x 22', '1623 x 10', '590 x 25', '302.4'],
                ['Girder 4', '1670 x 510 x 22 x 590 x 25', '1670.0', '510 x 22', '1623 x 10', '590 x 25', '302.4'],
                ['Girder 5', '1670 x 510 x 22 x 590 x 25', '1670.0', '510 x 22', '1623 x 10', '590 x 25', '302.4'],
              ],
            },
          },
          {
            id: 'cross_bracing_section_props',
            label: 'Cross Bracing Section Properties',
            tableData: {
              headers: ['Bay', 'Type', 'Section Designation', 'L (m)', 'A (cm²)', 'rz (cm)', 'Connection'],
              rows: [
                ['G1-G2', 'X-Bracing', '2x ISA 100 x 100 x 10', '3.000', '19.10', '3.07', 'Bolted'],
                ['G2-G3', 'X-Bracing', '2x ISA 100 x 100 x 10', '3.000', '19.10', '3.07', 'Bolted'],
                ['G3-G4', 'X-Bracing', '2x ISA 100 x 100 x 10', '3.000', '19.10', '3.07', 'Bolted'],
                ['G4-G5', 'X-Bracing', '2x ISA 100 x 100 x 10', '3.000', '19.10', '3.07', 'Bolted'],
              ],
            },
          },
          {
            id: 'end_diaphragm_section_props',
            label: 'End Diaphragm Section Properties',
            tableData: {
              headers: ['Position', 'Type', 'Section Designation', 'Connection', 'Spacing (m)', 'Status'],
              rows: [
                ['Abutment A1', 'Cross Bracing', '2x ISA 100 x 100 x 10', 'Bolted', '2.180', 'PASS'],
                ['Abutment A2', 'Cross Bracing', '2x ISA 100 x 100 x 10', 'Bolted', '2.180', 'PASS'],
              ],
            },
          },
          {
            id: 'shear_connector_details',
            label: 'Shear Connector Details',
            tableData: {
              headers: ['Girder', 'Stud Type', 'Diameter (mm)', 'Height (mm)', 'Rows', 'Transverse Spacing (mm)', 'Fu (MPa)'],
              rows: [
                ['Girder 1', 'Headed Stud', '25', '150', '2', '120', '495'],
                ['Girder 2', 'Headed Stud', '25', '150', '2', '120', '495'],
                ['Girder 3', 'Headed Stud', '25', '150', '2', '120', '495'],
                ['Girder 4', 'Headed Stud', '25', '150', '2', '120', '495'],
                ['Girder 5', 'Headed Stud', '25', '150', '2', '120', '495'],
              ],
            },
          },
          {
            id: 'deck_slab_props',
            label: 'Deck Slab Properties',
            tableData: {
              headers: ['Parameter', 'Top Slab', 'Bottom Slab', 'Overhang', 'Unit'],
              rows: [
                ['Slab Thickness', '250', '250', '250', 'mm'],
                ['Concrete Grade', 'M40', 'M40', 'M40', '-'],
                ['Clear Cover', '50', '50', '50', 'mm'],
                ['Main Rebar', 'Ø12 @ 230 c/c', 'Ø12 @ 175 c/c', 'Ø12 @ 75 c/c', 'mm'],
                ['Overhang Length', '-', '-', '1090', 'mm'],
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'analysis_results',
    label: 'Analysis Results',
    children: [
      {
        id: 'load_effects_girder',
        label: 'Load Effects - Girder',
        children: [
          {
            id: 'bmd_envelope',
            label: 'Bending Moment Diagram - Envelope',
            tableData: {
              headers: ['Girder', 'Span Location (m)', 'Mz,max Sagging (kNm)', 'Mz,max Hogging (kNm)', 'Governing Case'],
              rows: [
                ['Girder 1', '0.000', '0.0', '-124.5', 'Envelope'],
                ['Girder 1', '7.500', '224.8', '0.0', 'BASIC_1'],
                ['Girder 1', '15.000', '239.2', '0.0', 'Envelope'],
                ['Girder 1', '22.500', '224.8', '0.0', 'BASIC_1'],
                ['Girder 1', '30.000', '0.0', '-124.5', 'Envelope'],
              ],
            },
          },
          {
            id: 'sfd_envelope',
            label: 'Shear Force Diagram - Envelope',
            tableData: {
              headers: ['Girder', 'Span Location (m)', 'Vy,max Positive (kN)', 'Vy,max Negative (kN)', 'Governing Case'],
              rows: [
                ['Girder 1', '0.000', '39.97', '0.0', 'Envelope'],
                ['Girder 1', '7.500', '19.99', '-19.99', 'Envelope'],
                ['Girder 1', '15.000', '0.0', '0.0', 'Envelope'],
                ['Girder 1', '22.500', '0.0', '-19.99', 'Envelope'],
                ['Girder 1', '30.000', '0.0', '-39.97', 'Envelope'],
              ],
            },
          },
          {
            id: 'bmd_load_case',
            label: 'Bending Moment - By Load Case',
            tableData: {
              headers: ['Girder', 'Load Case', 'Location x (m)', 'Mz (kNm)', 'Capacity (kNm)', 'Utilization'],
              rows: [
                ['Girder 1', 'Dead Load', '15.000', '142.30', '6795.0', '0.021'],
                ['Girder 1', 'Live Load', '15.000', '96.94', '6795.0', '0.014'],
                ['Girder 2', 'Dead Load', '15.000', '168.45', '6795.0', '0.025'],
                ['Girder 2', 'Live Load', '15.000', '112.50', '6795.0', '0.017'],
              ],
            },
          },
          {
            id: 'sfd_load_case',
            label: 'Shear Force - By Load Case',
            tableData: {
              headers: ['Girder', 'Load Case', 'Location x (m)', 'Vy (kN)', 'Capacity (kN)', 'Utilization'],
              rows: [
                ['Girder 1', 'Dead Load', '0.000', '22.40', '3280.0', '0.007'],
                ['Girder 1', 'Live Load', '0.000', '17.57', '3280.0', '0.005'],
                ['Girder 2', 'Dead Load', '0.000', '26.80', '3280.0', '0.008'],
                ['Girder 2', 'Live Load', '0.000', '20.10', '3280.0', '0.006'],
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'design_results',
    label: 'Design Results',
    children: [
      {
        id: 'uls_checks',
        label: 'ULS Checks',
        children: [
          {
            id: 'flexural_resistance_check',
            label: 'Flexural Resistance Check',
            tableData: {
              headers: ['Girder', 'Location', 'Med (kNm)', 'Mc,Rd (kNm)', 'Ratio Med/Mc,Rd', 'Status'],
              rows: [
                ['Girder 1', 'Midspan (15m)', '5008.3', '6795.0', '0.737', 'PASS'],
                ['Girder 2', 'Midspan (15m)', '5420.1', '6795.0', '0.798', 'PASS'],
                ['Girder 3', 'Midspan (15m)', '5512.4', '6795.0', '0.811', 'PASS'],
                ['Girder 4', 'Midspan (15m)', '5420.1', '6795.0', '0.798', 'PASS'],
                ['Girder 5', 'Midspan (15m)', '5008.3', '6795.0', '0.737', 'PASS'],
              ],
            },
          },
          {
            id: 'shear_resistance_check',
            label: 'Shear Resistance Check',
            tableData: {
              headers: ['Girder', 'Location', 'Ved (kN)', 'Vb,Rd (kN)', 'Ratio Ved/Vb,Rd', 'Status'],
              rows: [
                ['Girder 1', 'Support (0m)', '2230.4', '3280.0', '0.680', 'PASS'],
                ['Girder 2', 'Support (0m)', '2415.2', '3280.0', '0.736', 'PASS'],
                ['Girder 3', 'Support (0m)', '2480.0', '3280.0', '0.756', 'PASS'],
                ['Girder 4', 'Support (0m)', '2415.2', '3280.0', '0.736', 'PASS'],
                ['Girder 5', 'Support (0m)', '2230.4', '3280.0', '0.680', 'PASS'],
              ],
            },
          },
          {
            id: 'bending_shear_interaction_check',
            label: 'Bending-Shear Interaction Check',
            tableData: {
              headers: ['Girder', 'Section Location', 'Med/MRd', 'Ved/VRd', 'Interaction Index', 'Status'],
              rows: [
                ['Girder 1', 'x = 3.75 m', '0.62', '0.51', '0.812', 'PASS'],
                ['Girder 2', 'x = 3.75 m', '0.66', '0.55', '0.845', 'PASS'],
              ],
            },
          },
          {
            id: 'ltb_check_construction',
            label: 'Lateral Torsional Buckling Check - Construction Stage',
            tableData: {
              headers: ['Girder', 'Segment', 'Med (kNm)', 'Mb,Rd (kNm)', 'UR', 'Status'],
              rows: [
                ['Girder 1', 'Bay 1 (0 - 3m)', '1840.0', '2385.0', '0.771', 'PASS'],
                ['Girder 2', 'Bay 1 (0 - 3m)', '1920.0', '2385.0', '0.805', 'PASS'],
              ],
            },
          },
        ],
      },
      {
        id: 'sls_checks',
        label: 'SLS Checks',
        children: [
          {
            id: 'deflection_dead_load',
            label: 'Deflection - Dead Load',
            tableData: {
              headers: ['Girder', 'Location', 'δ_DL (mm)', 'Camber Provided (mm)', 'Residual δ (mm)'],
              rows: [
                ['Girder 1', 'Midspan', '18.4', '20.0', '-1.6'],
                ['Girder 2', 'Midspan', '21.2', '22.0', '-0.8'],
              ],
            },
          },
          {
            id: 'deflection_live_load',
            label: 'Deflection - Live Load',
            tableData: {
              headers: ['Girder', 'Location', 'δ_LL (mm)', 'Limit L/800 (mm)', 'Ratio', 'Status'],
              rows: [
                ['Girder 1', 'Midspan (15m)', '23.9', '37.5', '0.637', 'PASS'],
                ['Girder 2', 'Midspan (15m)', '27.4', '37.5', '0.731', 'PASS'],
              ],
            },
          },
          {
            id: 'deflection_total_load',
            label: 'Deflection - Total Load',
            tableData: {
              headers: ['Girder', 'Total δ (mm)', 'Limit L/600 (mm)', 'UR', 'Status'],
              rows: [
                ['Girder 1', '42.3', '50.0', '0.846', 'PASS'],
                ['Girder 2', '48.6', '50.0', '0.972', 'PASS'],
              ],
            },
          },
          {
            id: 'stress_structural_steel_service',
            label: 'Stress in Structural Steel - Service',
            tableData: {
              headers: ['Girder', 'Fiber', 'σ_actual (MPa)', '0.75·fy (MPa)', 'UR', 'Status'],
              rows: [
                ['Girder 1', 'Bottom Flange Tension', '272.0', '350.0', '0.777', 'PASS'],
                ['Girder 1', 'Top Flange Compression', '241.5', '350.0', '0.690', 'PASS'],
              ],
            },
          },
          {
            id: 'stress_concrete_deck_service',
            label: 'Stress in Concrete Deck - Service',
            tableData: {
              headers: ['Deck Location', 'σ_c (MPa)', '0.48·fck (MPa)', 'UR', 'Status'],
              rows: [
                ['Sagging Region', '2.55', '19.2', '0.133', 'PASS'],
                ['Overhang Root', '5.54', '19.2', '0.289', 'PASS'],
              ],
            },
          },
          {
            id: 'stress_reinforcement_service',
            label: 'Stress in Reinforcement - Service',
            tableData: {
              headers: ['Rebar Layer', 'σ_s (MPa)', '0.80·fyk (MPa)', 'UR', 'Status'],
              rows: [
                ['Bottom Layer', '373.93', '400.0', '0.935', 'PASS'],
                ['Top Layer', '367.32', '400.0', '0.918', 'PASS'],
                ['Overhang', '352.84', '400.0', '0.882', 'PASS'],
              ],
            },
          },
        ],
      },
      {
        id: 'fatigue_checks',
        label: 'Fatigue Checks',
        children: [
          {
            id: 'fatigue_assessment_girder',
            label: 'Fatigue Assessment - Girder',
            tableData: {
              headers: ['Girder', 'Detail Category', 'Δσ_E2 (MPa)', 'Δσ_C / γMf (MPa)', 'UR', 'Status'],
              rows: [
                ['Girder 1', 'Welded Flange-Web (Cat 80)', '32.1', '68.0', '0.472', 'PASS'],
                ['Girder 2', 'Welded Flange-Web (Cat 80)', '35.4', '68.0', '0.521', 'PASS'],
              ],
            },
          },
        ],
      },
      {
        id: 'shear_connector_design',
        label: 'Shear Connector Design',
        children: [
          {
            id: 'shear_connector_capacity',
            label: 'Shear Connector Capacity',
            tableData: {
              headers: ['Parameter', 'Value', 'Unit', 'Remarks'],
              rows: [
                ['Connector Type', 'Headed Stud Ø25', '-', 'Length 150mm'],
                ['Concrete Strength', '40.0', 'MPa', 'M40 Concrete'],
                ['Ultimate Strength P_Rd', '139.6', 'kN/stud', 'IRC 112:2020 Eq. 10.3'],
                ['Fatigue Strength P_fat', '44.8', 'kN/stud', 'IRC 112:2020 Eq. 10.8'],
              ],
            },
          },
          {
            id: 'shear_connector_spacing_uls',
            label: 'Shear Connector Spacing - ULS Strength',
            tableData: {
              headers: ['Girder', 'V_Ed (kN/m)', 'Studs/Row', 'Calculated SL (mm)', 'Provided SL (mm)'],
              rows: [
                ['Girder 1', '765.2', '2', '364.54', '350.0'],
                ['Girder 2', '820.4', '2', '340.22', '325.0'],
              ],
            },
          },
          {
            id: 'shear_connector_spacing_fatigue',
            label: 'Shear Connector Spacing - Fatigue',
            tableData: {
              headers: ['Girder', 'V_fat (kN/m)', 'Studs/Row', 'Calculated SR (mm)', 'Provided SR (mm)'],
              rows: [
                ['Girder 1', '197.8', '2', '452.79', '450.0'],
                ['Girder 2', '215.1', '2', '416.55', '400.0'],
              ],
            },
          },
          {
            id: 'governing_shear_connector_spacing',
            label: 'Governing Shear Connector Spacing',
            tableData: {
              headers: ['Girder', 'ULS Spacing, SL (mm)', 'Fatigue Spacing, SR (mm)', 'Governing Spacing, min(SL, SR) (mm)'],
              rows: [
                ['Girder 1', '364.54', '452.79', '364.54'],
                ['Girder 2', '364.54', '452.79', '364.54'],
                ['Girder 3', '364.54', '452.79', '364.54'],
                ['Girder 4', '364.54', '452.79', '364.54'],
                ['Girder 5', '364.54', '452.79', '364.54'],
              ],
            },
          },
          {
            id: 'shear_connector_detailing_checks',
            label: 'Shear Connector Detailing Checks',
            tableData: {
              headers: ['Check', 'Required', 'Provided', 'Unit', 'Status'],
              rows: [
                ['Edge Distance', '≥ 25.0', '50.0', 'mm', 'PASS'],
                ['Longitudinal Spacing', '≥ 125.0', '350.0', 'mm', 'PASS'],
                ['Transverse Spacing', '≥ 100.0', '120.0', 'mm', 'PASS'],
                ['Concrete Cover Above Stud', '≥ 20.0', '50.0', 'mm', 'PASS'],
              ],
            },
          },
        ],
      },
      {
        id: 'transverse_crack_checks',
        label: 'Transverse And Crack Checks',
        children: [
          {
            id: 'transverse_shear_check_concrete',
            label: 'Transverse Shear Check in Concrete Slab',
            tableData: {
              headers: ['Section Location', 'V_Ed (kN/m)', 'V_Rd,c (kN/m)', 'UR', 'Status'],
              rows: [
                ['Interior Slab at Web', '88.04', '107.58', '0.818', 'PASS'],
                ['Overhang Slab Root', '101.05', '134.46', '0.751', 'PASS'],
              ],
            },
          },
          {
            id: 'crack_width_check',
            label: 'Crack Width Check',
            tableData: {
              headers: ['Location', 'wk (mm)', 'wk,max (mm)', 'UR', 'Status'],
              rows: [
                ['Bottom Sagging', '0.203', '0.300', '0.676', 'PASS'],
                ['Top Hogging', '0.218', '0.300', '0.726', 'PASS'],
                ['Overhang', '0.160', '0.300', '0.533', 'PASS'],
              ],
            },
          },
        ],
      },
      {
        id: 'design_summary',
        label: 'Design Summary',
        children: [
          {
            id: 'design_results_summary',
            label: 'Design Results Summary',
            tableData: {
              headers: ['Module / Stage', 'Governing Check', 'Demand', 'Capacity', 'UR (%)', 'Verdict'],
              rows: [
                ['Girder Flexure (ULS)', 'Bending Moment Mz', '5512.4 kNm', '6795.0 kNm', '81.1%', 'PASS'],
                ['Girder Shear (ULS)', 'Vertical Shear Vy', '2480.0 kN', '3280.0 kN', '75.6%', 'PASS'],
                ['Construction Stage LTB', 'Girder Segment Bay 1', '1920.0 kNm', '2385.0 kNm', '80.5%', 'PASS'],
                ['Deck Slab (ULS)', 'Overhang Moment', '102.97 kNm/m', '114.71 kNm/m', '89.8%', 'PASS'],
                ['Shear Connectors', 'Governing Spacing', '364.5 mm', '350.0 mm', '96.0%', 'PASS'],
                ['SLS Deflection', 'Midspan Live Load', '27.4 mm', '37.5 mm', '73.1%', 'PASS'],
                ['Overall Summary', 'All Checks Passed', '-', '-', '89.8%', 'PASS'],
              ],
            },
          },
        ],
      },
    ],
  },
];

export function hasMockSteelDesign(member: string, loadCase: string): boolean {
  if (!member || !loadCase) return false;
  const validMember = mockMemberIds.includes(member);
  const validLoadCase =
    loadCase === 'Design Envelope' ||
    loadCase === 'Envelope' ||
    (mockRawLoadCases.includes(loadCase) &&
      !loadCase.toLowerCase().includes('at global position'));
  return validMember && validLoadCase;
}

/** Both tabs reuse fixture results for each selection. Disabled chords are represented by null sections. */
export function getMockTransverseDesign(girderPair: string, loadCase: string) {
  if (!girderPair || !loadCase) return null;
  const mapTab = (
    tab:
      | typeof mockTransverseDesignData.crossbracing
      | typeof mockTransverseDesignData.endDiaphragm,
  ) => ({
    memberLabel: tab.schematicLabel,
    bracingType: String(tab.inputs.bracing_type ?? ''),
    topChordEnabled: Boolean(tab.inputs.top_chord_enabled),
    bottomChordEnabled: Boolean(tab.inputs.bottom_chord_enabled),
    inputs: tab.inputs,
    sections: {
      bracing: {
        sectionType: String(tab.inputs.bracing_section_type ?? ''),
        designation: String(tab.inputs.bracing_section_designation ?? ''),
        dimensions: tab.sectionProps.dimensions,
        properties: { ...tab.sectionProps.geo, ...tab.sectionProps.props, ...tab.sectionProps.moduli },
      },
      topChord: tab.inputs.top_chord_enabled
        ? {
            sectionType: String(tab.inputs.top_chord_section_type ?? ''),
            designation: String(tab.inputs.top_chord_section_designation ?? ''),
            dimensions: tab.sectionProps.dimensions,
        properties: { ...tab.sectionProps.geo, ...tab.sectionProps.props, ...tab.sectionProps.moduli },
          }
        : null,
      bottomChord: tab.inputs.bottom_chord_enabled
        ? {
            sectionType: String(tab.inputs.bottom_chord_section_type ?? ''),
            designation: String(tab.inputs.bottom_chord_section_designation ?? ''),
            dimensions: tab.sectionProps.dimensions,
        properties: { ...tab.sectionProps.geo, ...tab.sectionProps.props, ...tab.sectionProps.moduli },
          }
        : null,
    },
    results: tab.results.map((r) => ({ ...r, status: r.status as 'PASS' | 'FAIL' })),
  });

  return {
    girderPair,
    loadCombination: loadCase,
    crossbracing: mapTab(mockTransverseDesignData.crossbracing),
    endDiaphragm: mapTab(mockTransverseDesignData.endDiaphragm),
  };
}

/** Seed the dock with the field names consumed by the store. */
export function getInitialMockDesignResults() {
  return {
    member_ids: mockMemberIds,
    load_cases: mockRawLoadCases,
    dcr_values: mockDcrValues,
    status: 'success',
  };
}
