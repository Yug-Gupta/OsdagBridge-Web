/**
 * resultsTablesData.ts
 *
 * Use each table ID to link a selection tree leaf to its sample columns and rows.
 * Desktop reference: ui/dialogs/generate_results_values_builder.py (RESOLVER_MAP).
 */

export type ResultsCellValue = string | number;

export interface ResultsTableCategoryNode {
  id: string;
  label: string;
  children?: ResultsTableCategoryNode[];
}

export interface ResultsTableContent {
  id: string;
  label: string;
  columns: string[];
  rows: ResultsCellValue[][];
}

export interface ResultsDataSource {
  getTree: () => ResultsTableCategoryNode[];
  getTable: (tableId: string) => ResultsTableContent | null;
}

/**
 * 3-level table hierarchy mirroring desktop GENERATE_RESULTS_DEFAULTS
 * and RESOLVER_MAP in generate_results_values_builder.py.
 */
export const RESULTS_TABLE_TREE: ResultsTableCategoryNode[] = [
  {
    id: 'model_definition',
    label: 'Model Definition',
    children: [
      {
        id: 'bridge_configuration',
        label: 'Bridge Configuration',
        children: [
          { id: 'bridge_configuration_summary', label: 'Bridge Configuration Summary' },
          { id: 'material_properties_steel', label: 'Material Properties - Steel' },
          { id: 'material_properties_concrete', label: 'Material Properties - Concrete' },
        ],
      },
      {
        id: 'load_definitions',
        label: 'Load Definitions',
        children: [
          { id: 'permanent_load_summary', label: 'Permanent Load Summary' },
          { id: 'live_load_definitions', label: 'Live Load Definitions' },
          { id: 'wind_load_parameters', label: 'Wind Load Parameters' },
          { id: 'seismic_load_parameters', label: 'Seismic Load Parameters' },
          { id: 'temperature_load_parameters', label: 'Temperature Load Parameters' },
          { id: 'load_combinations', label: 'Load Combinations' },
        ],
      },
      {
        id: 'member_definitions',
        label: 'Member Definitions',
        children: [
          { id: 'girder_section_properties', label: 'Girder Section Properties' },
          { id: 'cross_bracing_section_properties', label: 'Cross Bracing Section Properties' },
          { id: 'end_diaphragm_section_properties', label: 'End Diaphragm Section Properties' },
          { id: 'shear_stud_properties', label: 'Shear Connector Details' },
          { id: 'deck_slab_properties', label: 'Deck Slab Properties' },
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
          { id: 'bending_moment_envelope', label: 'Bending Moment Diagram - Envelope' },
          { id: 'shear_force_envelope', label: 'Shear Force Diagram - Envelope' },
          { id: 'bending_moment_by_load_case', label: 'Bending Moment - By Load Case' },
          { id: 'shear_force_by_load_case', label: 'Shear Force - By Load Case' },
        ],
      },
      {
        id: 'analysis_deflections',
        label: 'Deflections',
        children: [
          { id: 'deflection_dead_load', label: 'Deflection - Dead Load' },
          { id: 'deflection_live_load', label: 'Deflection - Live Load' },
          { id: 'deflection_total_load', label: 'Deflection - Total Load' },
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
          { id: 'flexural_resistance_check', label: 'Flexural Resistance Check' },
          { id: 'shear_resistance_check', label: 'Shear Resistance Check' },
          { id: 'bending_shear_interaction_check', label: 'Bending-Shear Interaction Check' },
          { id: 'lateral_torsional_buckling_check', label: 'Lateral Torsional Buckling Check - Construction Stage' },
        ],
      },
      {
        id: 'sls_checks',
        label: 'SLS Checks',
        children: [
          { id: 'deflection_control_live', label: 'Deflection - Live Load' },
          { id: 'deflection_control_total', label: 'Deflection - Total Load' },
          { id: 'stress_steel_service', label: 'Stress in Structural Steel - Service' },
          { id: 'stress_concrete_service', label: 'Stress in Concrete Deck - Service' },
          { id: 'stress_reinf_service', label: 'Stress in Reinforcement - Service' },
        ],
      },
      {
        id: 'fatigue_checks',
        label: 'Fatigue Checks',
        children: [
          { id: 'fatigue_assessment_girder', label: 'Fatigue Assessment - Girder' },
        ],
      },
      {
        id: 'shear_connector_design',
        label: 'Shear Connector Design',
        children: [
          { id: 'shear_connector_capacity', label: 'Shear Connector Capacity' },
          { id: 'shear_connector_spacing_uls', label: 'Shear Connector Spacing - ULS Strength' },
          { id: 'shear_connector_spacing_fatigue', label: 'Shear Connector Spacing - Fatigue' },
          { id: 'governing_shear_connector_spacing', label: 'Governing Shear Connector Spacing' },
          { id: 'shear_connector_detailing_checks', label: 'Shear Connector Detailing Checks' },
        ],
      },
      {
        id: 'transverse_crack_checks',
        label: 'Transverse And Crack Checks',
        children: [
          { id: 'transverse_shear_check', label: 'Transverse Shear Check in Concrete Slab' },
          { id: 'crack_width_check', label: 'Crack Width Check' },
        ],
      },
      {
        id: 'design_summary',
        label: 'Design Summary',
        children: [
          { id: 'design_results_summary', label: 'Design Results Summary' },
        ],
      },
    ],
  },
];

/**
 * Mock table contents keyed by table ID.
 * Girder-indexed tables use G1..G4 in column 0 ("Girder" / "Member") so girder filtering
 * works identically to desktop generate_results_values_builder.py.
 * Load-case tables use "<Load Case> - Max (...)" / "<Load Case> - Min (...)" column pairs.
 */
export const MOCK_RESULTS_TABLES: Record<string, ResultsTableContent> = {
  bridge_configuration_summary: {
    id: 'bridge_configuration_summary',
    label: 'Bridge Configuration Summary',
    columns: [
      'Overall Width (m)',
      'Span (m)',
      'No. of Girders',
      'Girder Spacing (m)',
      'Deck Overhang (m)',
      'Skew Angle (deg)',
    ],
    rows: [[11.0, 30.0, 4, 2.75, 1.375, 0.0]],
  },
  material_properties_steel: {
    id: 'material_properties_steel',
    label: 'Material Properties - Steel',
    columns: [
      'Component',
      'Grade',
      'Ultimate Tensile Strength, Fu (MPa)',
      'Yield Strength, Fy (MPa)',
      'Modulus of Elasticity, E (MPa)',
      'Modulus of Rigidity, G (MPa)',
      "Poisson's Ratio, v",
      'Thermal Expansion Coefficient (x10^-6/C)',
    ],
    rows: [
      ['Girder', 'E 350A', 490.0, 350.0, 200000.0, 76923.08, 0.3, 12.0],
      ['Cross Bracing', 'E 350A', 490.0, 350.0, 200000.0, 76923.08, 0.3, 12.0],
      ['End Diaphragm', 'E 350A', 490.0, 350.0, 200000.0, 76923.08, 0.3, 12.0],
    ],
  },
  material_properties_concrete: {
    id: 'material_properties_concrete',
    label: 'Material Properties - Concrete',
    columns: [
      'Component',
      'Grade',
      'Characteristic Compressive Strength, fck (MPa)',
      'Mean Tensile Strength, fctm (MPa)',
      'Secant Modulus of Elasticity, Ecm (MPa)',
      'Modular Ratio',
      'Density (kN/m3)',
    ],
    rows: [['Deck Slab', 'M40', 40.0, 3.5, 31622.78, 6.33, 25.0]],
  },
  permanent_load_summary: {
    id: 'permanent_load_summary',
    label: 'Permanent Load Summary',
    columns: ['Load Category', 'Component', 'Magnitude', 'Unit', 'gamma_ULS', 'gamma_SLS'],
    rows: [
      ['Self Weight (DL)', 'Steel Girder', 4.25, 'kN/m', 1.35, 1.0],
      ['Self Weight (DL)', 'Concrete Deck', 16.35, 'kN/m', 1.35, 1.0],
      ['Superimposed DL', 'Wearing Course', 4.13, 'kN/m', 1.75, 1.2],
      ['Superimposed DL', 'Crash Barriers / Railings', 3.08, 'kN/m', 1.35, 1.0],
    ],
  },
  live_load_definitions: {
    id: 'live_load_definitions',
    label: 'Live Load Definitions',
    columns: ['Vehicle Class', 'Axle Load (kN)', 'Track Width (m)', 'Impact Factor', 'Centrifugal Force'],
    rows: [
      ['Class 70R Wheeled', 1000.0, 2.79, 1.1, 'No'],
      ['Class 70R Tracked', 700.0, 2.9, 1.1, 'No'],
      ['Class A Train (1)', 554.0, 2.3, 1.1, 'No'],
      ['Class A Train (2)', 554.0, 2.3, 1.1, 'No'],
    ],
  },
  wind_load_parameters: {
    id: 'wind_load_parameters',
    label: 'Wind Load Parameters',
    columns: ['Parameter', 'Value', 'Unit', 'Code Reference'],
    rows: [
      ['Basic Wind Speed (Vb)', 44.0, 'm/s', 'IRC 6:2017 Cl.209'],
      ['Terrain Category', 2, '-', 'Open Terrain'],
      ['Design Wind Pressure (Pz)', 1.42, 'kN/m2', 'Transverse'],
      ['Vertical Wind Lift', 0.75, 'kN/m2', 'Upward/Downward'],
    ],
  },
  seismic_load_parameters: {
    id: 'seismic_load_parameters',
    label: 'Seismic Load Parameters',
    columns: ['Parameter', 'Value', 'Unit', 'Code Reference'],
    rows: [
      ['Seismic Zone', 'Zone IV', '-', 'IRC 6:2017 Table B.1'],
      ['Zone Factor (Z)', 0.24, '-', 'IRC 6:2017'],
      ['Importance Factor (I)', 1.2, '-', 'Major Bridge'],
      ['Response Reduction (R)', 3.0, '-', 'Steel Bridge'],
      ['Horiz. Seismic Coeff (Ah)', 0.096, '-', 'Elastic Response'],
    ],
  },
  temperature_load_parameters: {
    id: 'temperature_load_parameters',
    label: 'Temperature Load Parameters',
    columns: ['Parameter', 'Min Temp (C)', 'Max Temp (C)', 'Range (C)', 'Diff. Gradient (C)'],
    rows: [
      ['Bridge Deck Uniform', 10.0, 45.0, 35.0, 'Non-Linear'],
      ['Temperature Rise', '-', '-', '+20.0', '+17.8 top'],
      ['Temperature Fall', '-', '-', '-15.0', '-8.2 bottom'],
    ],
  },
  load_combinations: {
    id: 'load_combinations',
    label: 'Load Combinations',
    columns: ['Combination ID', 'Description', 'Limit State', 'Equation'],
    rows: [
      ['BASIC_1', '1.35DL + 1.75DW + 1.50LL', 'ULS Strength', 'Cl. 202 Table B.2'],
      ['BASIC_2', '1.35DL + 1.75DW + 1.50WL', 'ULS Strength', 'Cl. 202 Table B.2'],
      ['BASIC_3', '1.35DL + 1.75DW + 1.50TL', 'ULS Strength', 'Cl. 202 Table B.2'],
      ['SLS_RARE_1', '1.00DL + 1.20DW + 1.00LL', 'SLS Rare', 'Cl. 202 Table B.3'],
      ['SLS_FREQUENT_1', '1.00DL + 1.00DW + 0.75LL', 'SLS Frequent', 'Cl. 202 Table B.3'],
    ],
  },
  girder_section_properties: {
    id: 'girder_section_properties',
    label: 'Girder Section Properties',
    columns: [
      'Member',
      'Span (m)',
      'Type',
      'Symmetry',
      'Total Depth (mm)',
      'Top Flange Width (mm)',
      'Top Flange Thickness (mm)',
      'Bottom Flange Width (mm)',
      'Bottom Flange Thickness (mm)',
      'Web Thickness (mm)',
      'Mass (kg/m)',
      'Area (cm2)',
    ],
    rows: [
      ['G1M1', 30.0, 'Welded', 'Unsymmetrical', 1670.0, 510.0, 22.0, 590.0, 25.0, 10.0, 302.4, 385.0],
      ['G2M1', 30.0, 'Welded', 'Unsymmetrical', 1670.0, 510.0, 22.0, 590.0, 25.0, 10.0, 302.4, 385.0],
      ['G3M1', 30.0, 'Welded', 'Unsymmetrical', 1670.0, 510.0, 22.0, 590.0, 25.0, 10.0, 302.4, 385.0],
      ['G4M1', 30.0, 'Welded', 'Unsymmetrical', 1670.0, 510.0, 22.0, 590.0, 25.0, 10.0, 302.4, 385.0],
    ],
  },
  cross_bracing_section_properties: {
    id: 'cross_bracing_section_properties',
    label: 'Cross Bracing Section Properties',
    columns: ['Member', 'Type', 'Section Designation', 'Length (m)', 'Area (cm2)', 'rz (cm)', 'Connection'],
    rows: [
      ['G1G2', 'X-Bracing', '2x ISA 100 x 100 x 10', 3.0, 19.1, 3.07, 'Bolted'],
      ['G2G3', 'X-Bracing', '2x ISA 100 x 100 x 10', 3.0, 19.1, 3.07, 'Bolted'],
      ['G3G4', 'X-Bracing', '2x ISA 100 x 100 x 10', 3.0, 19.1, 3.07, 'Bolted'],
    ],
  },
  end_diaphragm_section_properties: {
    id: 'end_diaphragm_section_properties',
    label: 'End Diaphragm Section Properties',
    columns: ['Position', 'Type', 'Section Designation', 'Connection', 'Spacing (m)', 'Status'],
    rows: [
      ['Abutment A1', 'Cross Bracing', '2x ISA 100 x 100 x 10', 'Bolted', 2.75, 'PASS'],
      ['Abutment A2', 'Cross Bracing', '2x ISA 100 x 100 x 10', 'Bolted', 2.75, 'PASS'],
    ],
  },
  shear_stud_properties: {
    id: 'shear_stud_properties',
    label: 'Shear Connector Details',
    columns: ['Girder', 'Stud Type', 'Diameter (mm)', 'Height (mm)', 'Rows', 'Transverse Spacing (mm)', 'Fu (MPa)'],
    rows: [
      ['Girder 1', 'Headed Stud', 25, 150, 2, 120, 495],
      ['Girder 2', 'Headed Stud', 25, 150, 2, 120, 495],
      ['Girder 3', 'Headed Stud', 25, 150, 2, 120, 495],
      ['Girder 4', 'Headed Stud', 25, 150, 2, 120, 495],
    ],
  },
  deck_slab_properties: {
    id: 'deck_slab_properties',
    label: 'Deck Slab Properties',
    columns: ['Parameter', 'Top Slab', 'Bottom Slab', 'Overhang', 'Unit'],
    rows: [
      ['Slab Thickness', 250, 250, 250, 'mm'],
      ['Concrete Grade', 'M40', 'M40', 'M40', '-'],
      ['Clear Cover', 50, 50, 50, 'mm'],
      ['Main Rebar', '12 @ 230 c/c', '12 @ 175 c/c', '12 @ 75 c/c', 'mm'],
      ['Overhang Length', '-', '-', 1375, 'mm'],
    ],
  },
  bending_moment_envelope: {
    id: 'bending_moment_envelope',
    label: 'Bending Moment Diagram - Envelope',
    columns: ['Girder', 'Maximum Bending Moment, Mmax (kNm)', 'Minimum Bending Moment, Mmin (kNm)'],
    rows: [
      ['Girder 1', 5008.3, -124.5],
      ['Girder 2', 5420.1, -138.2],
      ['Girder 3', 5420.1, -138.2],
      ['Girder 4', 5008.3, -124.5],
    ],
  },
  shear_force_envelope: {
    id: 'shear_force_envelope',
    label: 'Shear Force Diagram - Envelope',
    columns: ['Girder', 'Maximum Shear Force, Vmax (kN)', 'Minimum Shear Force, Vmin (kN)'],
    rows: [
      ['Girder 1', 2230.4, -2230.4],
      ['Girder 2', 2415.2, -2415.2],
      ['Girder 3', 2415.2, -2415.2],
      ['Girder 4', 2230.4, -2230.4],
    ],
  },
  bending_moment_by_load_case: {
    id: 'bending_moment_by_load_case',
    label: 'Bending Moment - By Load Case',
    columns: [
      'Girder',
      'BASIC_1: 1.35DL + 1.75DW + 1.50LL - Max (kNm)',
      'BASIC_1: 1.35DL + 1.75DW + 1.50LL - Min (kNm)',
      'BASIC_2: 1.35DL + 1.75DW + 1.50WL - Max (kNm)',
      'BASIC_2: 1.35DL + 1.75DW + 1.50WL - Min (kNm)',
      'Dead Load (Self Weight) - Max (kNm)',
      'Dead Load (Self Weight) - Min (kNm)',
      'Live Load (Class 70R Wheeled) - Max (kNm)',
      'Live Load (Class 70R Wheeled) - Min (kNm)',
    ],
    rows: [
      ['Girder 1', 5008.3, 0.0, 3410.5, -124.5, 2110.0, 0.0, 1480.2, -45.0],
      ['Girder 2', 5420.1, 0.0, 3620.8, -138.2, 2245.0, 0.0, 1690.5, -52.4],
      ['Girder 3', 5420.1, 0.0, 3620.8, -138.2, 2245.0, 0.0, 1690.5, -52.4],
      ['Girder 4', 5008.3, 0.0, 3410.5, -124.5, 2110.0, 0.0, 1480.2, -45.0],
    ],
  },
  shear_force_by_load_case: {
    id: 'shear_force_by_load_case',
    label: 'Shear Force - By Load Case',
    columns: [
      'Girder',
      'BASIC_1: 1.35DL + 1.75DW + 1.50LL - Max (kN)',
      'BASIC_1: 1.35DL + 1.75DW + 1.50LL - Min (kN)',
      'BASIC_2: 1.35DL + 1.75DW + 1.50WL - Max (kN)',
      'BASIC_2: 1.35DL + 1.75DW + 1.50WL - Min (kN)',
      'Dead Load (Self Weight) - Max (kN)',
      'Dead Load (Self Weight) - Min (kN)',
      'Live Load (Class 70R Wheeled) - Max (kN)',
      'Live Load (Class 70R Wheeled) - Min (kN)',
    ],
    rows: [
      ['Girder 1', 2230.4, -2230.4, 1520.0, -1520.0, 910.4, -910.4, 680.2, -680.2],
      ['Girder 2', 2415.2, -2415.2, 1640.5, -1640.5, 975.0, -975.0, 745.8, -745.8],
      ['Girder 3', 2415.2, -2415.2, 1640.5, -1640.5, 975.0, -975.0, 745.8, -745.8],
      ['Girder 4', 2230.4, -2230.4, 1520.0, -1520.0, 910.4, -910.4, 680.2, -680.2],
    ],
  },
  deflection_dead_load: {
    id: 'deflection_dead_load',
    label: 'Deflection - Dead Load',
    columns: ['Girder', 'Location', 'Dead Load Deflection (mm)', 'Camber Provided (mm)', 'Residual Deflection (mm)'],
    rows: [
      ['Girder 1', 'Midspan', 18.4, 20.0, -1.6],
      ['Girder 2', 'Midspan', 21.2, 22.0, -0.8],
      ['Girder 3', 'Midspan', 21.2, 22.0, -0.8],
      ['Girder 4', 'Midspan', 18.4, 20.0, -1.6],
    ],
  },
  deflection_live_load: {
    id: 'deflection_live_load',
    label: 'Deflection - Live Load',
    columns: ['Girder', 'Location', 'Live Load Deflection (mm)', 'Limit L/800 (mm)', 'Ratio', 'Status'],
    rows: [
      ['Girder 1', 'Midspan (15m)', 23.9, 37.5, 0.637, 'PASS'],
      ['Girder 2', 'Midspan (15m)', 27.4, 37.5, 0.731, 'PASS'],
      ['Girder 3', 'Midspan (15m)', 27.4, 37.5, 0.731, 'PASS'],
      ['Girder 4', 'Midspan (15m)', 23.9, 37.5, 0.637, 'PASS'],
    ],
  },
  deflection_total_load: {
    id: 'deflection_total_load',
    label: 'Deflection - Total Load',
    columns: ['Girder', 'Total Deflection (mm)', 'Limit L/600 (mm)', 'UR', 'Status'],
    rows: [
      ['Girder 1', 42.3, 50.0, 0.846, 'PASS'],
      ['Girder 2', 48.6, 50.0, 0.972, 'PASS'],
      ['Girder 3', 48.6, 50.0, 0.972, 'PASS'],
      ['Girder 4', 42.3, 50.0, 0.846, 'PASS'],
    ],
  },
  flexural_resistance_check: {
    id: 'flexural_resistance_check',
    label: 'Flexural Resistance Check',
    columns: ['Girder', 'Location', 'Med (kNm)', 'Mc,Rd (kNm)', 'Ratio Med/Mc,Rd', 'Status'],
    rows: [
      ['Girder 1', 'Midspan (15m)', 5008.3, 6795.0, 0.737, 'PASS'],
      ['Girder 2', 'Midspan (15m)', 5420.1, 6795.0, 0.798, 'PASS'],
      ['Girder 3', 'Midspan (15m)', 5420.1, 6795.0, 0.798, 'PASS'],
      ['Girder 4', 'Midspan (15m)', 5008.3, 6795.0, 0.737, 'PASS'],
    ],
  },
  shear_resistance_check: {
    id: 'shear_resistance_check',
    label: 'Shear Resistance Check',
    columns: ['Girder', 'Location', 'Ved (kN)', 'Vb,Rd (kN)', 'Ratio Ved/Vb,Rd', 'Status'],
    rows: [
      ['Girder 1', 'Support (0m)', 2230.4, 3280.0, 0.68, 'PASS'],
      ['Girder 2', 'Support (0m)', 2415.2, 3280.0, 0.736, 'PASS'],
      ['Girder 3', 'Support (0m)', 2415.2, 3280.0, 0.736, 'PASS'],
      ['Girder 4', 'Support (0m)', 2230.4, 3280.0, 0.68, 'PASS'],
    ],
  },
  bending_shear_interaction_check: {
    id: 'bending_shear_interaction_check',
    label: 'Bending-Shear Interaction Check',
    columns: ['Girder', 'Section Location', 'Med/MRd', 'Ved/VRd', 'Interaction Index', 'Status'],
    rows: [
      ['Girder 1', 'x = 3.75 m', 0.62, 0.51, 0.812, 'PASS'],
      ['Girder 2', 'x = 3.75 m', 0.66, 0.55, 0.845, 'PASS'],
      ['Girder 3', 'x = 3.75 m', 0.66, 0.55, 0.845, 'PASS'],
      ['Girder 4', 'x = 3.75 m', 0.62, 0.51, 0.812, 'PASS'],
    ],
  },
  lateral_torsional_buckling_check: {
    id: 'lateral_torsional_buckling_check',
    label: 'Lateral Torsional Buckling Check - Construction Stage',
    columns: ['Girder', 'Segment', 'Med (kNm)', 'Mb,Rd (kNm)', 'UR', 'Status'],
    rows: [
      ['Girder 1', 'Bay 1 (0 - 3m)', 1840.0, 2385.0, 0.771, 'PASS'],
      ['Girder 2', 'Bay 1 (0 - 3m)', 1920.0, 2385.0, 0.805, 'PASS'],
      ['Girder 3', 'Bay 1 (0 - 3m)', 1920.0, 2385.0, 0.805, 'PASS'],
      ['Girder 4', 'Bay 1 (0 - 3m)', 1840.0, 2385.0, 0.771, 'PASS'],
    ],
  },
  stress_steel_service: {
    id: 'stress_steel_service',
    label: 'Stress in Structural Steel - Service',
    columns: ['Girder', 'Fiber', 'Actual Stress (MPa)', 'Allowable 0.75*fy (MPa)', 'UR', 'Status'],
    rows: [
      ['Girder 1', 'Bottom Flange Tension', 272.0, 350.0, 0.777, 'PASS'],
      ['Girder 1', 'Top Flange Compression', 241.5, 350.0, 0.69, 'PASS'],
      ['Girder 2', 'Bottom Flange Tension', 284.1, 350.0, 0.812, 'PASS'],
      ['Girder 3', 'Bottom Flange Tension', 284.1, 350.0, 0.812, 'PASS'],
      ['Girder 4', 'Bottom Flange Tension', 272.0, 350.0, 0.777, 'PASS'],
    ],
  },
  stress_concrete_service: {
    id: 'stress_concrete_service',
    label: 'Stress in Concrete Deck - Service',
    columns: ['Member', 'Concrete Stress (MPa)', 'Allowable Stress (MPa)', 'Utilization Ratio', 'Status'],
    rows: [
      ['Deck Slab (Bottom)', 2.55, 19.2, 0.133, 'PASS'],
      ['Deck Slab (Top)', 5.54, 19.2, 0.289, 'PASS'],
    ],
  },
  stress_reinf_service: {
    id: 'stress_reinf_service',
    label: 'Stress in Reinforcement - Service',
    columns: ['Member', 'Rebar Stress (MPa)', 'Allowable Stress (MPa)', 'Utilization Ratio', 'Status'],
    rows: [
      ['Deck Slab (Bottom)', 373.93, 400.0, 0.935, 'PASS'],
      ['Deck Slab (Top)', 367.32, 400.0, 0.918, 'PASS'],
    ],
  },
  fatigue_assessment_girder: {
    id: 'fatigue_assessment_girder',
    label: 'Fatigue Assessment - Girder',
    columns: ['Girder', 'Detail Category', 'Stress Range (MPa)', 'Allowable (MPa)', 'UR', 'Status'],
    rows: [
      ['Girder 1', 'Welded Flange-Web (Cat 80)', 32.1, 68.0, 0.472, 'PASS'],
      ['Girder 2', 'Welded Flange-Web (Cat 80)', 35.4, 68.0, 0.521, 'PASS'],
      ['Girder 3', 'Welded Flange-Web (Cat 80)', 35.4, 68.0, 0.521, 'PASS'],
      ['Girder 4', 'Welded Flange-Web (Cat 80)', 32.1, 68.0, 0.472, 'PASS'],
    ],
  },
  shear_connector_capacity: {
    id: 'shear_connector_capacity',
    label: 'Shear Connector Capacity',
    columns: ['Parameter', 'Value', 'Unit', 'Remarks'],
    rows: [
      ['Connector Type', 'Headed Stud 25mm', '-', 'Length 150mm'],
      ['Concrete Strength', 40.0, 'MPa', 'M40 Concrete'],
      ['Ultimate Strength P_Rd', 139.6, 'kN/stud', 'IRC 112:2020 Eq. 10.3'],
      ['Fatigue Strength P_fat', 44.8, 'kN/stud', 'IRC 112:2020 Eq. 10.8'],
    ],
  },
  shear_connector_spacing_uls: {
    id: 'shear_connector_spacing_uls',
    label: 'Shear Connector Spacing - ULS Strength',
    columns: ['Girder', 'V_Ed (kN/m)', 'Studs/Row', 'Calculated SL (mm)', 'Provided SL (mm)'],
    rows: [
      ['Girder 1', 765.2, 2, 364.54, 350.0],
      ['Girder 2', 820.4, 2, 340.22, 325.0],
      ['Girder 3', 820.4, 2, 340.22, 325.0],
      ['Girder 4', 765.2, 2, 364.54, 350.0],
    ],
  },
  shear_connector_spacing_fatigue: {
    id: 'shear_connector_spacing_fatigue',
    label: 'Shear Connector Spacing - Fatigue',
    columns: ['Girder', 'V_fat (kN/m)', 'Studs/Row', 'Calculated SR (mm)', 'Provided SR (mm)'],
    rows: [
      ['Girder 1', 197.8, 2, 452.79, 450.0],
      ['Girder 2', 215.1, 2, 416.55, 400.0],
      ['Girder 3', 215.1, 2, 416.55, 400.0],
      ['Girder 4', 197.8, 2, 452.79, 450.0],
    ],
  },
  governing_shear_connector_spacing: {
    id: 'governing_shear_connector_spacing',
    label: 'Governing Shear Connector Spacing',
    columns: ['Girder', 'ULS Spacing, SL (mm)', 'Fatigue Spacing, SR (mm)', 'Governing Spacing, min(SL, SR) (mm)'],
    rows: [
      ['Girder 1', 364.54, 452.79, 364.54],
      ['Girder 2', 340.22, 416.55, 340.22],
      ['Girder 3', 340.22, 416.55, 340.22],
      ['Girder 4', 364.54, 452.79, 364.54],
    ],
  },
  shear_connector_detailing_checks: {
    id: 'shear_connector_detailing_checks',
    label: 'Shear Connector Detailing Checks',
    columns: ['Check', 'Required', 'Provided', 'Unit', 'Status'],
    rows: [
      ['Edge Distance', '>= 25.0', 50.0, 'mm', 'PASS'],
      ['Longitudinal Spacing', '>= 125.0', 350.0, 'mm', 'PASS'],
      ['Transverse Spacing', '>= 100.0', 120.0, 'mm', 'PASS'],
      ['Concrete Cover Above Stud', '>= 20.0', 50.0, 'mm', 'PASS'],
    ],
  },
  transverse_shear_check: {
    id: 'transverse_shear_check',
    label: 'Transverse Shear Check in Concrete Slab',
    columns: ['Section Location', 'V_Ed (kN/m)', 'V_Rd,c (kN/m)', 'UR', 'Status'],
    rows: [
      ['Interior Slab at Web', 88.04, 107.58, 0.818, 'PASS'],
      ['Overhang Slab Root', 101.05, 134.46, 0.751, 'PASS'],
    ],
  },
  crack_width_check: {
    id: 'crack_width_check',
    label: 'Crack Width Check',
    columns: ['Location', 'wk (mm)', 'wk,max (mm)', 'UR', 'Status'],
    rows: [
      ['Bottom Sagging', 0.203, 0.3, 0.676, 'PASS'],
      ['Top Hogging', 0.218, 0.3, 0.726, 'PASS'],
      ['Overhang', 0.16, 0.3, 0.533, 'PASS'],
    ],
  },
  design_results_summary: {
    id: 'design_results_summary',
    label: 'Design Results Summary',
    columns: ['Module / Stage', 'Governing Check', 'Demand', 'Capacity', 'UR (%)', 'Verdict'],
    rows: [
      ['Girder Flexure (ULS)', 'Bending Moment Mz', '5420.1 kNm', '6795.0 kNm', '79.8%', 'PASS'],
      ['Girder Shear (ULS)', 'Vertical Shear Vy', '2415.2 kN', '3280.0 kN', '73.6%', 'PASS'],
      ['Construction Stage LTB', 'Girder Segment Bay 1', '1920.0 kNm', '2385.0 kNm', '80.5%', 'PASS'],
      ['Deck Slab (ULS)', 'Overhang Moment', '102.97 kNm/m', '114.71 kNm/m', '89.8%', 'PASS'],
      ['Shear Connectors', 'Governing Spacing', '340.2 mm', '325.0 mm', '95.5%', 'PASS'],
      ['SLS Deflection', 'Midspan Live Load', '27.4 mm', '37.5 mm', '73.1%', 'PASS'],
      ['Overall Summary', 'All Checks Passed', '-', '-', '89.8%', 'PASS'],
    ],
  },
};

// SLS Deflection Control aliases point to the same underlying deflection tables,
// matching desktop RESOLVER_MAP in generate_results_values_builder.py.
MOCK_RESULTS_TABLES.deflection_control_live = {
  ...MOCK_RESULTS_TABLES.deflection_live_load,
  id: 'deflection_control_live',
};
MOCK_RESULTS_TABLES.deflection_control_total = {
  ...MOCK_RESULTS_TABLES.deflection_total_load,
  id: 'deflection_control_total',
};

export const mockResultsDataSource: ResultsDataSource = {
  getTree: () => RESULTS_TABLE_TREE,
  getTable: (tableId: string) => MOCK_RESULTS_TABLES[tableId] ?? null,
};
