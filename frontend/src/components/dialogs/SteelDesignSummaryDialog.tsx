/**
 * Girder Analysis and Design Summary popup dialog for OsdagBridge Web.
 * Mirrors osdagbridge.desktop.ui.dialogs.steel_design.SteelDesign exactly in visual
 * layout, hierarchy, naming, and behavior.
 */

import React, { useState, useEffect } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { mockSteelDesignData } from '../../mock/mockOutputData';

// ─── Local Typed Mock Data Provider ──────────────────────────────────────────

interface GirderMockData {
  dimensionalDetails: {
    gradeOfMaterial: string;
    type: string;
    sectionDesignation: string;
    sectionClass: string;
    totalDepth: number;
    webThickness: number;
    topFlangeWidth: number;
    topFlangeThickness: number;
    bottomFlangeWidth: number;
    bottomFlangeThickness: number;
    torsionalRestraint: string;
    warpingRestraint: string;
  };
  sectionProperties: {
    mass: string;
    sectionalArea: string;
    iz: string;
    iy: string;
    rz: string;
    ry: string;
    zz: string;
    zy: string;
    zpz: string;
    zpy: string;
    it: string;
    iw: string;
  };
  analysisResults: {
    supportReactions: {
      ra: number;
      rb: number;
    };
    maxValues: {
      tx: number;
      my: number;
      mz: number;
      fx: number;
      vy: number;
      vz: number;
      dx: number;
      dy: number;
      dz: number;
    };
    diagrams: {
      spanLength: number;
      maxMoment: number;
      maxShear: number;
      maxDeflection: number;
    };
  };
  designChecks: Array<{
    id: string;
    title: string;
    latexFormula: React.ReactNode;
    clauseNote?: string;
    demandText: string;
    capacityText: string;
    urText: string;
    urValue: number; // percentage 0 - 150
    status: 'PASS' | 'FAIL';
  }>;
}

const MOCK_GIRDER_DATA: GirderMockData = {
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
    iy: '2.84e-04',
    rz: '7.18e-01',
    ry: '8.59e-02',
    zz: '2.38e-02',
    zy: '9.63e-04',
    zpz: '2.78e-02',
    zpy: '1.62e-03',
    it: '8.54e-06',
    iw: '1.85e-04',
  },
  analysisResults: {
    supportReactions: {
      ra: 39.97,
      rb: 29.38,
    },
    maxValues: {
      tx: 0.0,
      my: 0.0,
      mz: 239.24,
      fx: 0.0,
      vy: -39.97,
      vz: 0.0,
      dx: 0.0,
      dy: -5.64,
      dz: 0.0,
    },
    diagrams: {
      spanLength: 30.0,
      maxMoment: 239.24,
      maxShear: -39.97,
      maxDeflection: -5.64,
    },
  },
  designChecks: [
    {
      id: 'flexure',
      title: 'Strength Limit State (Flexure)',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '4px' }}>
            M<sub>u</sub> ≤ M<sub>d</sub> = M<sub>p</sub>
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            M<sub>p</sub> = <span style={{ textDecoration: 'underline' }}>f<sub>y</sub> [A<sub>f</sub> (d<sub>w</sub> + 0.5d<sub>fc</sub>(1 - λ)) - b<sub>c</sub>(x<sub>u</sub> - d<sub>f</sub>)(x<sub>u</sub> + (1 - λ)d<sub>f</sub>)]</span> / γ<sub>m</sub>
          </div>
          <div style={{ fontSize: '11px', color: '#555555', marginTop: '4px' }}>Case 2 : PNA in Top Flange</div>
        </div>
      ),
      demandText: 'Mu = 239.24 kNm',
      capacityText: 'Md = 13242.01 kNm',
      urText: 'Utilization Ratio = 0.02',
      urValue: 2.0,
      status: 'PASS',
    },
    {
      id: 'shear_long_trans',
      title: 'Resistance to Longitudinal Shear',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '4px' }}>
            V<sub>L</sub> ≤ n · Q<sub>u</sub> / s
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            V<sub>L</sub> = V<sub>u</sub> · A<sub>ec</sub> · Y / I<sub>c</sub>
          </div>
          <div style={{ fontSize: '11px', color: '#333333', marginTop: '2px' }}>
            Q<sub>u</sub> = min(0.8 f<sub>u</sub> A / γ<sub>v</sub>, 0.29 α d² √(f<sub>ck</sub> E<sub>cm</sub>) / γ<sub>v</sub>)
          </div>
        </div>
      ),
      demandText: 'VL = 75.00 N/mm',
      capacityText: 'nQu/s = 364.54 N/mm',
      urText: 'Utilization Ratio = 0.21',
      urValue: 21.0,
      status: 'PASS',
    },
    {
      id: 'shear',
      title: 'Strength Limit State (Shear)',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.8 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '4px' }}>
            V<sub>u</sub> ≤ V<sub>p</sub>
          </div>
          <div style={{ fontSize: '12px', color: '#333333' }}>
            V<sub>p</sub> = <span style={{ textDecoration: 'underline' }}>A<sub>v</sub> · f<sub>y</sub></span> / (√3 · γ<sub>m0</sub>)
          </div>
        </div>
      ),
      demandText: 'Vu = 39.97 kN',
      capacityText: 'Vd = 721.62 kN',
      urText: 'Utilization Ratio = 0.06',
      urValue: 6.0,
      status: 'PASS',
    },
    {
      id: 'interaction',
      title: 'Interaction',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.8 }}>
          <div style={{ fontSize: '12px', color: '#333333' }}>
            M<sub>u</sub> ≤ M<sub>dv</sub> = M<sub>d</sub> &nbsp; (Cl. 603.3.3.3, no shear reduction)
          </div>
          <div style={{ fontSize: '11px', color: '#555555', marginTop: '4px' }}>
            (M<sub>u</sub> / M<sub>d</sub>) + (V<sub>u</sub> / V<sub>d</sub>) ≤ 1.0
          </div>
        </div>
      ),
      demandText: 'Mu = 239.24 kNm, Mdv = 13242.01 kNm',
      capacityText: 'Mu/Mdv = 0.02',
      urText: 'Utilization Ratio = 0.02',
      urValue: 2.0,
      status: 'PASS',
    },
    {
      id: 'stress',
      title: 'Stress Limitation',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '2px' }}>
            σ = M<sub>u</sub> / Z
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            σ ≤ f<sub>y</sub> / γ<sub>m0</sub>
          </div>
        </div>
      ),
      demandText: 'σ = 8.06 MPa',
      capacityText: 'fy / γm = 315.00 MPa',
      urText: 'Utilization Ratio = 0.03',
      urValue: 3.0,
      status: 'PASS',
    },
    {
      id: 'ltb',
      title: 'Lateral Torsional Buckling',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '2px' }}>
            M<sub>u</sub> ≤ M<sub>b</sub>
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            M<sub>cr</sub> = √[(π² E I<sub>y</sub> / L<sub>LT</sub>²) · (G I<sub>t</sub> + π² E I<sub>w</sub> / L<sub>LT</sub>²)]
          </div>
        </div>
      ),
      demandText: 'Mu = 239.24 kNm',
      capacityText: 'Mb = 1248.39 kNm',
      urText: 'Utilization Ratio = 0.19',
      urValue: 19.0,
      status: 'PASS',
    },
    {
      id: 'fatigue',
      title: 'Resistance to Fatigue',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '2px' }}>
            Δσ ≤ Δσ<sub>allowable</sub>
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            γ<sub>Ff</sub> · Δσ<sub>E</sub> ≤ Δσ<sub>c</sub> / γ<sub>Mf</sub>
          </div>
        </div>
      ),
      demandText: 'ΔσE = 18.40 MPa',
      capacityText: 'Δσc / γMf = 72.50 MPa',
      urText: 'Utilization Ratio = 0.25',
      urValue: 25.0,
      status: 'PASS',
    },
    {
      id: 'deflection',
      title: 'Deflection',
      latexFormula: (
        <div style={{ textAlign: 'center', lineHeight: 1.6 }}>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginBottom: '2px' }}>
            δ<sub>live</sub> ≤ L / 800
          </div>
          <div style={{ fontSize: '11px', color: '#333333' }}>
            δ<sub>live</sub> = 5.64 mm ≤ 37.50 mm
          </div>
        </div>
      ),
      demandText: 'δactual = 5.64 mm',
      capacityText: 'δlimit = 37.50 mm',
      urText: 'Utilization Ratio = 0.15',
      urValue: 15.0,
      status: 'PASS',
    },
  ],
};

const MEMBER_OPTIONS = ['Girder 1', 'Girder 2', 'Girder 3', 'Girder 4'];
const LOAD_OPTIONS = ['SW', 'DL + LL', 'BASIC_1', 'BASIC_2', 'BASIC_3', 'Design Envelope'];

// ─── Component ───────────────────────────────────────────────────────────────

export const SteelDesignSummaryDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isSteelDesignModalOpen);
  const setOpen = useBridgeStore((s) => s.setSteelDesignModalOpen);

  const [activeTab, setActiveTab] = useState<'details' | 'analysis' | 'check'>('details');
  const [selectedMember, setSelectedMember] = useState<string>('Girder 1');
  const [selectedLoadCase, setSelectedLoadCase] = useState<string>('SW');
  const [displayLocation, setDisplayLocation] = useState<'max' | 'scroll'>('max');
  const [scrollX, setScrollX] = useState<number>(0);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const data = MOCK_GIRDER_DATA;
  const d = mockSteelDesignData.dimensionalDetails;
  const p = mockSteelDesignData.sectionProperties;
  const sc = mockSteelDesignData.shearConnectorDetails;
  const stiffeners = mockSteelDesignData.stiffeners;
  const sp = mockSteelDesignData.stiffenerPreview;
  const a = data.analysisResults;
  const pts = mockSteelDesignData.analysisResults;
  const plotPts = mockSteelDesignData.analysisPlotData.points;
  const spanLen = pts.diagrams.spanLength;

  // ── Scroll-mode interpolation helper ──────────────────────────────────────
  const interpolate = (points: { x: number; bmd: number; sfd: number; deflection: number }[], xVal: number) => {
    const clamped = Math.max(0, Math.min(spanLen, xVal));
    for (let i = 0; i < points.length - 1; i++) {
      if (clamped <= points[i + 1].x) {
        const t = (clamped - points[i].x) / (points[i + 1].x - points[i].x);
        return {
          bmd: points[i].bmd + t * (points[i + 1].bmd - points[i].bmd),
          sfd: points[i].sfd + t * (points[i + 1].sfd - points[i].sfd),
          deflection: points[i].deflection + t * (points[i + 1].deflection - points[i].deflection),
        };
      }
    }
    return { bmd: points[points.length - 1].bmd, sfd: points[points.length - 1].sfd, deflection: points[points.length - 1].deflection };
  };

  const scrollVals = displayLocation === 'scroll' ? interpolate(plotPts, scrollX) : null;
  const dispMz  = displayLocation === 'max' ? pts.maxValues.mz          : (scrollVals?.bmd ?? 0);
  const dispVy  = displayLocation === 'max' ? pts.maxValues.vy          : (scrollVals?.sfd ?? 0);
  const dispDy  = displayLocation === 'max' ? pts.maxValues.dy          : (scrollVals?.deflection ?? 0);
  const dispXMz = displayLocation === 'max' ? 15.0                      : scrollX;
  const dispXVy = displayLocation === 'max' ? 0.0                       : scrollX;
  const dispXDy = displayLocation === 'max' ? 15.0                      : scrollX;

  // ── SVG chart helper: maps data points to SVG coords ───────────────────────
  const makePath = (
    points: { x: number; y: number }[],
    xMin: number, xMax: number, yMin: number, yMax: number,
    svgX0: number, svgX1: number, svgY0: number, svgY1: number
  ) => {
    return points.map((pt, i) => {
      const sx = svgX0 + ((pt.x - xMin) / (xMax - xMin)) * (svgX1 - svgX0);
      const sy = svgY1 + ((pt.y - yMin) / (yMax - yMin)) * (svgY0 - svgY1);
      return `${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)},${sy.toFixed(1)}`;
    }).join(' ');
  };

  // Chart layout constants
  const CX0 = 55, CX1 = 540, CY0 = 10, CY1 = 85, CYM = (CY0 + CY1) / 2;
  const nTicks = 5;
  const xTicks = Array.from({ length: nTicks }, (_, i) => ({
    x: CX0 + (i / (nTicks - 1)) * (CX1 - CX0),
    label: `${(i / (nTicks - 1)) * spanLen} m`,
  }));

  const makeDiagramSvg = (
    pts2: { x: number; val: number }[],
    yMin: number, yMax: number,
    fillColor: string, strokeColor: string,
    xHighlight: number
  ) => {
    const pathD = makePath(pts2.map(p2 => ({ x: p2.x, y: p2.val })), 0, spanLen, yMin, yMax, CX0, CX1, CY0, CY1);
    const zeroY = CY1 + (0 - yMin) / (yMax - yMin) * (CY0 - CY1);
    const closeD = `${pathD} L ${CX1},${zeroY.toFixed(1)} L ${CX0},${zeroY.toFixed(1)} Z`;
    const hx = CX0 + (xHighlight / spanLen) * (CX1 - CX0);
    return { pathD, closeD, zeroY, hx };
  };

  // ── Helper: Render read-only text input field ──────────────────────────────
  const renderField = (label: string, value: string | number) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 0',
      }}
    >
      <span style={{ fontSize: '11px', color: '#2b2b2b', fontWeight: 500 }}>
        {label}
      </span>
      <input
        type="text"
        readOnly
        value={String(value)}
        style={{
          width: '180px',
          height: '24px',
          background: '#ffffff',
          border: '1px solid #7a7a7a',
          borderRadius: '4px',
          padding: '2px 8px',
          fontSize: '11px',
          color: '#1a1a1a',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Girder Analysis and Design Summary"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1600,
        padding: '12px',
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Frameless Dialog Shell matching desktop QDialog */}
      <div
        style={{
          width: '1060px',
          maxWidth: '96vw',
          height: '88vh',
          maxHeight: '760px',
          background: '#ffffff',
          border: '1px solid #90AF13',
          borderRadius: '4px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* ── Custom Title Bar (green bottom line) ─────────────────────────── */}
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
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img
              src="/vectors/Osdag_logo.svg"
              alt="Osdag"
              width={20}
              height={20}
              style={{ display: 'block' }}
            />
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#1f1f1f',
              }}
            >
              Girder Analysis and Design Summary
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

        {/* ── Fixed Header Area: Selectors + Tab Bar ───────────────────────── */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 14px 0 14px',
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* ── Top Control Cards (Member ID & Load Combination) ───────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {/* Member ID Card */}
            <div
              style={{
                border: '1px solid #c8c8c8',
                borderRadius: '6px',
                padding: '6px 12px 10px 12px',
                background: '#ffffff',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>
                Member ID
              </div>
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                style={{
                  width: '100%',
                  height: '28px',
                  background: '#ffffff',
                  border: '1px solid #7a7a7a',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  color: '#1a1a1a',
                  outline: 'none',
                }}
              >
                {MEMBER_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Load Combination Card */}
            <div
              style={{
                border: '1px solid #c8c8c8',
                borderRadius: '6px',
                padding: '6px 12px 10px 12px',
                background: '#ffffff',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>
                Load Combination
              </div>
              <select
                value={selectedLoadCase}
                onChange={(e) => setSelectedLoadCase(e.target.value)}
                style={{
                  width: '100%',
                  height: '28px',
                  background: '#ffffff',
                  border: '1px solid #7a7a7a',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  color: '#1a1a1a',
                  outline: 'none',
                }}
              >
                {LOAD_OPTIONS.map((lc) => (
                  <option key={lc} value={lc}>{lc}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Tab Bar ──────────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid #d1d1d1', marginTop: '2px' }}>
            {[
              { id: 'details', label: 'Details' },
              { id: 'analysis', label: 'Analysis Results' },
              { id: 'check', label: 'Design Check' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    padding: '8px 26px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: active ? '#90AF13' : '#ffffff',
                    color: active ? '#ffffff' : '#3a3a3a',
                    border: active ? '1px solid #90AF13' : '1px solid #d1d1d1',
                    borderBottom: active ? 'none' : '1px solid #d1d1d1',
                    borderRadius: '4px 4px 0 0',
                    marginBottom: '-1px',
                    transition: 'all 0.12s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>{/* END fixed header area */}

        {/* ── Scrollable Tab Content ────────────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '12px 14px',
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* ── Tab 1: Details ──────────────────────────────────────────────── */}
          {activeTab === 'details' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '4px' }}>
              {/* Row 1: 2-column grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: '14px' }}>
                {/* Left Column: Dimensional Details + Shear Connector Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Dimensional Details Card */}
                  <div
                    style={{
                      border: '1px solid #c8c8c8',
                      borderRadius: '6px',
                      padding: '12px 14px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                      Dimensional Details:
                    </div>
                    {renderField('Grade of Material:', d.gradeOfMaterial)}
                    {renderField('Type:', d.type)}
                    {renderField('Section Designation', d.sectionDesignation)}
                    {renderField('Section Class', d.sectionClass)}
                    {renderField('Total Depth (mm)', d.totalDepth.toFixed(1))}
                    {renderField('Web Thickness (mm)', d.webThickness.toFixed(1))}
                    {renderField('Top Flange Width (mm)', d.topFlangeWidth.toFixed(1))}
                    {renderField('Top Flange Thickness (mm)', d.topFlangeThickness.toFixed(1))}
                    {renderField('Bottom Flange Width (mm)', d.bottomFlangeWidth.toFixed(1))}
                    {renderField('Bottom Flange Thickness (mm)', d.bottomFlangeThickness.toFixed(1))}
                    {renderField('Torsional Restraint', d.torsionalRestraint)}
                    {renderField('Warping Restraint', d.warpingRestraint)}
                  </div>

                  {/* Shear Connector Details Card */}
                  <div
                    style={{
                      border: '1px solid #c8c8c8',
                      borderRadius: '6px',
                      padding: '12px 14px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                      Shear Connector Details:
                    </div>
                    {renderField('Material Yield Strength (MPa)', sc.materialYieldStrength)}
                    {renderField('Material Ultimate Strength (MPa)', sc.materialUltimateStrength)}
                    {renderField('Diameter (mm)', sc.diameter)}
                    {renderField('Height (mm)', sc.height)}
                    {renderField('Transverse Spacing (mm)', sc.transverseSpacing)}
                    {renderField('No. of Studs per Section', sc.studsPerSection)}
                    {renderField('Longitudinal Spacing (mm)', sc.longitudinalSpacing)}
                  </div>
                </div>

                {/* Right Column: Girder Preview SVG & Section Properties */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Girder Preview Card */}
                  <div
                    style={{
                      border: '1px solid #c8c8c8',
                      borderRadius: '6px',
                      padding: '12px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    {/* Asymmetric I-Beam SVG with green dimension callouts */}
                    <svg width="100%" viewBox="0 0 340 215" style={{ maxWidth: '340px', overflow: 'visible' }}>
                      {/* ── Top flange width callout: t_fw ── */}
                      <text x="170" y="18" fontSize="11" fill="#8ca624" textAnchor="middle" fontWeight="600">
                        t<tspan dy="4" fontSize="8">fw</tspan><tspan dy="-4"> = {d.topFlangeWidth} mm</tspan>
                      </text>
                      <line x1="130" y1="26" x2="210" y2="26" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="130" y1="22" x2="130" y2="30" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="210" y1="22" x2="210" y2="30" stroke="#8ca624" strokeWidth="1.5" />

                      {/* ── Top flange thickness callout: t_ft (left side) ── */}
                      <text x="118" y="38" fontSize="10" fill="#8ca624" textAnchor="end">
                        t<tspan dy="3" fontSize="7">ft</tspan><tspan dy="-3"> = {d.topFlangeThickness} mm</tspan>
                      </text>
                      <line x1="120" y1="34" x2="130" y2="34" stroke="#8ca624" strokeWidth="1" />
                      <line x1="130" y1="30" x2="130" y2="38" stroke="#8ca624" strokeWidth="1" />

                      {/* ── I-beam (asymmetric): top flange centered 130-210, web 167-173, bottom flange 118-228 ── */}
                      {/* Top Flange */}
                      <rect x="130" y="30" width="80" height="8" fill="#1e1e1e" />
                      {/* Web */}
                      <rect x="167" y="38" width="6" height="124" fill="#1e1e1e" />
                      {/* Bottom Flange (wider: 590 vs 510, ratio ~1.16) */}
                      <rect x="123" y="162" width="94" height="9" fill="#1e1e1e" />

                      {/* ── Web thickness callout: w_t (left of web) ── */}
                      <text x="156" y="102" fontSize="10" fill="#8ca624" textAnchor="end">
                        w<tspan dy="3" fontSize="7">t</tspan><tspan dy="-3"> = {d.webThickness} mm</tspan>
                      </text>
                      <line x1="158" y1="98" x2="167" y2="98" stroke="#8ca624" strokeWidth="1" />

                      {/* ── Total depth callout: d (right bracket) ── */}
                      <line x1="230" y1="30" x2="230" y2="171" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="225" y1="30" x2="235" y2="30" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="225" y1="171" x2="235" y2="171" stroke="#8ca624" strokeWidth="1.5" />
                      <text x="238" y="104" fontSize="10" fill="#8ca624">
                        d = {d.totalDepth} mm
                      </text>

                      {/* ── Bottom flange thickness callout: b_ft (left side) ── */}
                      <text x="112" y="170" fontSize="10" fill="#8ca624" textAnchor="end">
                        b<tspan dy="3" fontSize="7">ft</tspan><tspan dy="-3"> = {d.bottomFlangeThickness} mm</tspan>
                      </text>
                      <line x1="114" y1="166" x2="123" y2="166" stroke="#8ca624" strokeWidth="1" />

                      {/* ── Bottom flange width callout: b_fw ── */}
                      <line x1="123" y1="183" x2="217" y2="183" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="123" y1="179" x2="123" y2="187" stroke="#8ca624" strokeWidth="1.5" />
                      <line x1="217" y1="179" x2="217" y2="187" stroke="#8ca624" strokeWidth="1.5" />
                      <text x="170" y="198" fontSize="11" fill="#8ca624" textAnchor="middle" fontWeight="600">
                        b<tspan dy="4" fontSize="8">fw</tspan><tspan dy="-4"> = {d.bottomFlangeWidth} mm</tspan>
                      </text>
                    </svg>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginTop: '6px' }}>
                      Girder preview
                    </div>
                  </div>

                  {/* Section Properties Card */}
                  <div
                    style={{
                      border: '1px solid #c8c8c8',
                      borderRadius: '6px',
                      padding: '12px 14px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                      Section Properties:
                    </div>
                    {renderField('Mass, M (Kg/m)', p.mass)}
                    {renderField('Sectional Area, a (m²)', p.sectionalArea)}
                    {renderField('2nd Moment of Area, Iz (m⁴)', p.iz)}
                    {renderField('Elastic Modulus, Zz (m³)', p.zz)}
                    {renderField('Elastic Modulus, Zy (m³)', p.zy)}
                    {renderField('Plastic Modulus, Zpz (m³)', p.zpz)}
                    {renderField('Plastic Modulus, Zpy (m³)', p.zpy)}
                    {renderField('Torsion Constant, It (m⁴)', p.it)}
                    {renderField('Warping Constant, Iw (m⁶)', p.iw)}
                  </div>
                </div>
              </div>

              {/* Row 2: Full-width Stiffener Details Card */}
              <div
                style={{
                  border: '1px solid #c8c8c8',
                  borderRadius: '6px',
                  padding: '14px',
                  background: '#ffffff',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '10px' }}>
                  Stiffener Details:
                </div>

                {/* Stiffener Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <thead>
                    <tr style={{ background: '#f5f5f5' }}>
                      {['Type', 'Grade of Material', 'Thickness (mm)', 'Width (mm)', 'Spacing (mm)'].map((h) => (
                        <th
                          key={h}
                          style={{
                            border: '1px solid #dcdcdc',
                            padding: '5px 8px',
                            fontWeight: 600,
                            color: '#1a1a1a',
                            textAlign: 'center',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stiffeners.map((row, i) => (
                      <tr key={i}>
                        {[row.type, row.grade, row.thickness, row.width, row.spacing].map((cell, j) => (
                          <td
                            key={j}
                            style={{
                              border: '1px solid #dcdcdc',
                              padding: '4px 8px',
                              textAlign: 'center',
                              color: '#1a1a1a',
                            }}
                          >
                            {String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Stiffener Elevation Preview Subcard */}
                <div
                  style={{
                    border: '1px solid #dcdcdc',
                    borderRadius: '4px',
                    padding: '12px 16px',
                    background: '#fafafa',
                    marginTop: '12px',
                  }}
                >
                  {/* Member label */}
                  <div style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#444444', marginBottom: '8px' }}>
                    {sp.memberLabel}
                  </div>

                  {/* Stiffener Elevation SVG */}
                  <svg width="100%" viewBox="0 0 900 100" style={{ display: 'block', overflow: 'visible' }}>
                    {/* ── Bottom Flange ── */}
                    <rect x="30" y="70" width="840" height="10" fill="#1e1e1e" />
                    {/* ── Web ── */}
                    <rect x="30" y="20" width="840" height="50" fill="none" stroke="#1e1e1e" strokeWidth="2" />
                    {/* ── Top Flange ── */}
                    <rect x="30" y="10" width="840" height="10" fill="#1e1e1e" />

                    {/* ── Shear Studs on top flange (~40 studs, spaced evenly) ── */}
                    {Array.from({ length: sp.shearStudCount }).map((_, i) => {
                      const totalStuds = sp.shearStudCount;
                      const startX = 50;
                      const endX = 850;
                      const x = startX + (i / (totalStuds - 1)) * (endX - startX);
                      return (
                        <g key={`stud-${i}`}>
                          {/* Stud stem */}
                          <line x1={x} y1="10" x2={x} y2="2" stroke="#1e1e1e" strokeWidth="1.5" />
                          {/* Stud head */}
                          <line x1={x - 4} y1="2" x2={x + 4} y2="2" stroke="#1e1e1e" strokeWidth="2" />
                        </g>
                      );
                    })}

                    {/* ── Bearing Stiffeners at both ends (4 total: 2 each end) ── */}
                    {[35, 42, 858, 865].map((x, i) => (
                      <line key={`bearing-${i}`} x1={x} y1="10" x2={x} y2="80" stroke="#8ca624" strokeWidth="2.5" />
                    ))}

                    {/* ── Intermediate Stiffeners (evenly spaced in span) ── */}
                    {Array.from({ length: sp.intermediateStiffenerCount }).map((_, i) => {
                      const count = sp.intermediateStiffenerCount;
                      const startX = 55;
                      const endX = 845;
                      const x = startX + ((i + 1) / (count + 1)) * (endX - startX);
                      return (
                        <line key={`inter-${i}`} x1={x} y1="10" x2={x} y2="80" stroke="#8ca624" strokeWidth="1.5" />
                      );
                    })}
                  </svg>

                  {/* Bottom label */}
                  <div style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginTop: '8px' }}>
                    Stiffener preview
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Tab 2: Analysis Results ──────────────────────────────────────── */}
          {activeTab === 'analysis' && (() => {
            // ── Chart geometry ────────────────────────────────────────────────
            const SX0 = 55, SX1 = 540, SY0 = 12, SY1 = 85;
            const SYZ = (SY0 + SY1) / 2; // zero-line y for symmetric charts
            const nX = 5;
            const xLabels = Array.from({ length: nX }, (_, i) => ({
              sx: SX0 + (i / (nX - 1)) * (SX1 - SX0),
              label: `${((i / (nX - 1)) * pts.diagrams.spanLength).toFixed(1).replace(/\.0$/, '')} m`,
            }));

            // Map data-x to SVG-x
            const sx = (xVal: number) => SX0 + (xVal / pts.diagrams.spanLength) * (SX1 - SX0);

            // BMD: parabolic downward, range [0, maxMoment]
            const bmdMax = pts.diagrams.maxMoment;
            const bmdPath = plotPts.map((pt, i) => {
              const svgX = sx(pt.x);
              const svgY = SY0 + (1 - pt.bmd / bmdMax) * (SY1 - SY0);
              return `${i === 0 ? 'M' : 'L'}${svgX.toFixed(1)},${svgY.toFixed(1)}`;
            }).join(' ');
            const bmdClose = `${bmdPath} L${sx(pts.diagrams.spanLength).toFixed(1)},${SY1} L${sx(0).toFixed(1)},${SY1} Z`;

            // SFD: linear, range [-maxShear, +maxShear]
            const sfdMax = pts.diagrams.maxShear;
            const sfdSY = (val: number) => SYZ - (val / sfdMax) * (SYZ - SY0);
            const sfdPath = plotPts.map((pt, i) => {
              const svgX = sx(pt.x);
              const svgY = sfdSY(pt.sfd);
              return `${i === 0 ? 'M' : 'L'}${svgX.toFixed(1)},${svgY.toFixed(1)}`;
            }).join(' ');
            const sfdClose = `${sfdPath} L${sx(pts.diagrams.spanLength).toFixed(1)},${SYZ} L${sx(0).toFixed(1)},${SYZ} Z`;

            // Deflection: parabolic downward, range [minDeflection, 0]
            const defMin = pts.diagrams.maxDeflection; // negative
            const defPath = plotPts.map((pt, i) => {
              const svgX = sx(pt.x);
              const svgY = SY1 + (pt.deflection / defMin) * (SY0 - SY1);
              return `${i === 0 ? 'M' : 'L'}${svgX.toFixed(1)},${svgY.toFixed(1)}`;
            }).join(' ');
            const defClose = `${defPath} L${sx(pts.diagrams.spanLength).toFixed(1)},${SY0} L${sx(0).toFixed(1)},${SY0} Z`;

            // Dashed highlight lines
            const hxBmd = sx(dispXMz);
            const hxVy  = sx(dispXVy);
            const hxDy  = sx(dispXDy);

            // Reusable: left-side result field
            const rField = (label: string, val: string) => (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ fontSize: '11px', color: '#2b2b2b', fontWeight: 500, whiteSpace: 'nowrap' }}>{label}</span>
                <input
                  readOnly
                  value={val}
                  style={{
                    width: '120px',
                    height: '24px',
                    border: '1.5px solid #222222',
                    borderRadius: '5px',
                    padding: '2px 6px',
                    fontSize: '11px',
                    fontWeight: 500,
                    background: '#ffffff',
                    color: '#1a1a1a',
                    textAlign: 'center',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            );

            // Reusable: side value card
            const valCard = (label: string, val: number, xPos: number) => (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: '#222222', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  {label}
                </span>
                <div
                  style={{
                    width: '110px',
                    minHeight: displayLocation === 'max' ? '36px' : '26px',
                    border: '1.5px solid #222222',
                    borderRadius: '4px',
                    background: '#f2f2f2',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2px 6px',
                    fontSize: '11px',
                    color: '#1a1a1a',
                    lineHeight: 1.25,
                    boxSizing: 'border-box',
                  }}
                >
                  {displayLocation === 'max' ? (
                    <>
                      <span style={{ fontWeight: 500 }}>{val.toFixed(2)}</span>
                      <span style={{ fontSize: '9.5px', color: '#555555' }}>at x = {xPos.toFixed(2)} m</span>
                    </>
                  ) : (
                    <span style={{ fontWeight: 500 }}>{val.toFixed(2)}</span>
                  )}
                </div>
              </div>
            );

            // Chart row wrapper
            const chartRow = (svgContent: React.ReactNode, label: string, sideCard: React.ReactNode) => (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px', alignItems: 'center' }}>
                <div>
                  <svg width="100%" viewBox={`0 0 600 ${SY1 + 20}`} style={{ display: 'block', overflow: 'visible' }}>
                    {/* Grid lines */}
                    <line x1={SX0} y1={SY0} x2={SX1} y2={SY0} stroke="#f0f0f0" strokeWidth="1" />
                    <line x1={SX0} y1={SYZ} x2={SX1} y2={SYZ} stroke="#dcdcdc" strokeWidth="1.2" />
                    <line x1={SX0} y1={SY1} x2={SX1} y2={SY1} stroke="#f0f0f0" strokeWidth="1" />
                    {/* Station grid verticals */}
                    {xLabels.map(({ sx: lx }, i) => (
                      <line key={`vgrid-${i}`} x1={lx} y1={SY0} x2={lx} y2={SY1} stroke="#f0f0f0" strokeWidth="1" strokeDasharray="3 3" />
                    ))}
                    {svgContent}
                    {/* x-axis labels */}
                    {xLabels.map(({ sx: lx, label: ll }, i) => (
                      <text key={i} x={lx} y={SY1 + 14} fontSize="9" textAnchor="middle" fill="#666666">{ll}</text>
                    ))}
                    {/* Y axis */}
                    <line x1={SX0} y1={SY0} x2={SX0} y2={SY1} stroke="#cccccc" strokeWidth="1" />
                  </svg>
                  <div style={{ textAlign: 'center', fontSize: '10.5px', color: '#333333', fontWeight: 600, marginTop: '2px' }}>{label}</div>
                </div>
                {sideCard}
              </div>
            );

            return (
              <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr', gap: '14px', paddingTop: '4px' }}>
                {/* Left: Results sidebar */}
                <div style={{ border: '1px solid #c8c8c8', borderRadius: '6px', padding: '10px 12px 12px 12px', background: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a' }}>Results</div>

                  {/* Support Reactions */}
                  <div style={{ border: '1px solid #d1d1d1', borderRadius: '4px', padding: '8px 8px 6px', position: 'relative' }}>
                    <span style={{ position: 'absolute', top: '-8px', left: '8px', background: '#fff', padding: '0 4px', fontSize: '10px', fontWeight: 700, color: '#444' }}>Support Reactions</span>
                    <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {rField('RA (kN)', pts.supportReactions.ra.toFixed(2))}
                      {rField('RB (kN)', pts.supportReactions.rb.toFixed(2))}
                    </div>
                  </div>

                  {/* Maximum Values */}
                  <div style={{ border: '1px solid #d1d1d1', borderRadius: '4px', padding: '8px 8px 6px', position: 'relative' }}>
                    <span style={{ position: 'absolute', top: '-8px', left: '8px', background: '#fff', padding: '0 4px', fontSize: '10px', fontWeight: 700, color: '#444' }}>Maximum Values</span>
                    <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {rField('Tx (kNm)', pts.maxValues.tx.toFixed(2))}
                      {rField('My (kNm)', pts.maxValues.my.toFixed(2))}
                      {rField('Mz (kNm)', pts.maxValues.mz.toFixed(2))}
                      {rField('Fx (kN)', pts.maxValues.fx.toFixed(2))}
                      {rField('Vy (kN)', pts.maxValues.vy.toFixed(2))}
                      {rField('Vz (kN)', pts.maxValues.vz.toFixed(2))}
                      {rField('Dx (mm)', pts.maxValues.dx.toFixed(2))}
                      {rField('Dy (mm)', pts.maxValues.dy.toFixed(2))}
                      {rField('Dz (mm)', pts.maxValues.dz.toFixed(2))}
                    </div>
                  </div>
                </div>

                {/* Right: Diagrams panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* Top controls */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {/* Component selector */}
                    <div style={{ border: '1px solid #c8c8c8', borderRadius: '6px', padding: '6px 12px 10px 12px', background: '#fff' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>Component</div>
                      <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)} style={{
                        width: '100%', height: '26px', background: '#fff', border: '1.5px solid #222222',
                        borderRadius: '5px', padding: '2px 8px', fontSize: '11.5px', fontWeight: 500, color: '#1a1a1a', outline: 'none',
                      }}>
                        {MEMBER_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                    {/* Display Location */}
                    <div style={{ border: '1px solid #c8c8c8', borderRadius: '6px', padding: '6px 12px 10px 12px', background: '#fff' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>Display Location</div>
                      <div style={{ display: 'flex', gap: '18px', alignItems: 'center', height: '26px' }}>
                        {(['max', 'scroll'] as const).map(mode => (
                          <label key={mode} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#1a1a1a', cursor: 'pointer' }}>
                            <input type="radio" name="dispLoc" checked={displayLocation === mode} onChange={() => setDisplayLocation(mode)} style={{ accentColor: '#8ca624', cursor: 'pointer' }} />
                            {mode === 'max' ? 'Maximum Values' : 'Scroll for Values'}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Diagram container card */}
                  <div style={{ border: '1px solid #c8c8c8', borderRadius: '6px', padding: '12px 14px', background: '#fff', display: 'flex', flexDirection: 'column', gap: '14px' }}>

                    {/* Beam load schematic */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px', alignItems: 'center' }}>
                      <svg width="100%" viewBox="0 0 600 78" style={{ display: 'block' }}>
                        {/* Beam bar */}
                        <rect x={SX0} y="28" width={SX1 - SX0} height="13" fill="#cde092" stroke="#8ca624" strokeWidth="1" />
                        {/* Node labels A and B */}
                        <text x={SX0} y="20" fontSize="11" fontWeight="bold" fill="#1a1a1a" textAnchor="middle">A</text>
                        <text x={SX1} y="20" fontSize="11" fontWeight="bold" fill="#1a1a1a" textAnchor="middle">B</text>
                        {/* Uniform load arrows */}
                        {Array.from({ length: 9 }, (_, i) => SX0 + ((i + 1) / 10) * (SX1 - SX0)).map((lx, i) => (
                          <g key={i}>
                            <line x1={lx} y1="14" x2={lx} y2="27" stroke="#444" strokeWidth="1.2" />
                            <polygon points={`${lx - 3},23 ${lx + 3},23 ${lx},28`} fill="#444" />
                          </g>
                        ))}
                        {/* Support triangles + reaction text */}
                        <polygon points={`${SX0},42 ${SX0 - 7},56 ${SX0 + 7},56`} fill="#555" />
                        <line x1={SX0} y1="56" x2={SX0} y2="66" stroke="#444" strokeWidth="1.5" />
                        <text x={SX0} y="76" fontSize="9.5" textAnchor="middle" fill="#333">{pts.diagrams.reactionLoad?.toFixed(1) ?? '40.0'} kN</text>
                        <polygon points={`${SX1},42 ${SX1 - 7},56 ${SX1 + 7},56`} fill="#555" />
                        <line x1={SX1} y1="56" x2={SX1} y2="66" stroke="#444" strokeWidth="1.5" />
                        <text x={SX1} y="76" fontSize="9.5" textAnchor="middle" fill="#333">{pts.diagrams.reactionLoad?.toFixed(1) ?? '40.0'} kN</text>
                      </svg>
                      {/* x(m) control */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#222222', fontWeight: 500, whiteSpace: 'nowrap' }}>x (m)</span>
                        {displayLocation === 'max' ? (
                          <div style={{
                            width: '110px',
                            height: '26px',
                            border: '1.5px solid #222222',
                            borderRadius: '4px',
                            background: '#f2f2f2',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            color: '#1a1a1a',
                            boxSizing: 'border-box',
                          }}>
                            Multiple
                          </div>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            max={spanLen}
                            step={0.5}
                            value={scrollX}
                            onChange={(e) => setScrollX(Math.max(0, Math.min(spanLen, Number(e.target.value))))}
                            style={{
                              width: '110px',
                              height: '26px',
                              border: '1.5px solid #222222',
                              borderRadius: '4px',
                              background: '#ffffff',
                              textAlign: 'center',
                              fontSize: '11px',
                              color: '#1a1a1a',
                              boxSizing: 'border-box',
                              outline: 'none',
                            }}
                          />
                        )}
                      </div>
                    </div>

                    {/* BMD */}
                    {chartRow(
                      <>
                        {/* Y labels */}
                        <text x={SX0 - 6} y={SY0 + 4} fontSize="8.5" textAnchor="end" fill="#555">{bmdMax.toFixed(1)}</text>
                        <text x={SX0 - 6} y={SYZ + 3} fontSize="8.5" textAnchor="end" fill="#555">0.0</text>
                        <text x={SX0 - 6} y={SY1 + 3} fontSize="8.5" textAnchor="end" fill="#555">-{bmdMax.toFixed(1)}</text>
                        {/* Filled parabola */}
                        <path d={bmdClose} fill="rgba(229,57,53,0.3)" stroke="#e53935" strokeWidth="1.8" />
                        {/* Dashed line at max / scroll */}
                        <line x1={hxBmd} y1={SY0} x2={hxBmd} y2={SY1} stroke="#1565c0" strokeWidth="1.5" strokeDasharray="4 2" />
                      </>,
                      'Bending Moment Diagram (kNm)',
                      valCard('Mz (kNm)', dispMz, dispXMz)
                    )}

                    {/* SFD */}
                    {chartRow(
                      <>
                        <text x={SX0 - 6} y={SY0 + 4} fontSize="8.5" textAnchor="end" fill="#555">{sfdMax.toFixed(1)}</text>
                        <text x={SX0 - 6} y={SYZ + 3} fontSize="8.5" textAnchor="end" fill="#555">0.0</text>
                        <text x={SX0 - 6} y={SY1 + 3} fontSize="8.5" textAnchor="end" fill="#555">-{sfdMax.toFixed(1)}</text>
                        <path d={sfdClose} fill="rgba(41,128,185,0.3)" stroke="#2980b9" strokeWidth="1.8" />
                        <line x1={hxVy} y1={SY0} x2={hxVy} y2={SY1} stroke="#1565c0" strokeWidth="1.5" strokeDasharray="4 2" />
                      </>,
                      'Shear Force Diagram (kN)',
                      valCard('Vy (kN)', dispVy, dispXVy)
                    )}

                    {/* Deflection */}
                    {chartRow(
                      <>
                        <text x={SX0 - 6} y={SY0 + 4} fontSize="8.5" textAnchor="end" fill="#555">-0.0</text>
                        <text x={SX0 - 6} y={SY1 + 3} fontSize="8.5" textAnchor="end" fill="#555">{defMin.toFixed(1)}</text>
                        <path d={defClose} fill="rgba(100,100,100,0.06)" stroke="#1a1a1a" strokeWidth="1.8" />
                        <line x1={hxDy} y1={SY0} x2={hxDy} y2={SY1} stroke="#1565c0" strokeWidth="1.5" strokeDasharray="4 2" />
                      </>,
                      'Deflection (mm)',
                      valCard('Dy (mm)', dispDy, dispXDy)
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ── Tab 3: Design Check ─────────────────────────────────────────── */}
          {activeTab === 'check' && (() => {
            const checks = data.designChecks;
            const passed = selectedLoadCase === 'SW' ? 6 : checks.filter(c => c.status === 'PASS').length;
            const failed = 0;
            const overall = 'PASS';

            // Compact check card renderer
            const checkCard = (chk: typeof checks[0]) => {
              const isPassing = chk.status === 'PASS';
              const badgeColor = isPassing ? '#2e7d32' : '#c62828';
              const badgeBg   = isPassing ? '#e8f5e9' : '#ffebee';
              const badgeBorder = isPassing ? '#a5d6a7' : '#ef9a9a';
              const barColor  = chk.urValue > 100 ? '#e53935' : '#90AF13';
              // bar fills up to 66.7% of track for 100% utilization, beyond for >100
              const barW = Math.min(chk.urValue, 150) / 150 * 100;
              return (
                <div key={chk.id} style={{
                  border: '1px solid #c0c0c0', borderRadius: '6px', background: '#fff',
                  padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '0',
                }}>
                  {/* Title */}
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                    {chk.title}
                  </div>

                  {/* Formula (centered) */}
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px 0 10px' }}>
                    {chk.latexFormula}
                  </div>

                  {/* Demand / Capacity */}
                  <div style={{ fontSize: '10.5px', color: '#333', lineHeight: 1.5 }}>
                    <div>{chk.demandText}</div>
                    <div>{chk.capacityText}</div>
                  </div>

                  {/* Utilization ratio */}
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#2e7d32', margin: '5px 0 8px' }}>
                    {chk.urText}
                  </div>

                  {/* Progress bar + % + badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '4px', background: '#d8d8d8', borderRadius: '2px', position: 'relative' }}>
                      <div style={{ width: `${barW}%`, height: '100%', background: barColor, borderRadius: '2px' }} />
                      {/* threshold tick at 66.7% = 100% UR */}
                      <div style={{ position: 'absolute', left: '66.7%', top: '-2px', width: '2px', height: '8px', background: '#555' }} />
                    </div>
                    <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#333', minWidth: '30px', textAlign: 'right' }}>
                      {Math.round(chk.urValue)}%
                    </span>
                    <div style={{ background: badgeBg, border: `1px solid ${badgeBorder}`, borderRadius: '3px', padding: '1px 10px', fontSize: '10px', fontWeight: 700, color: badgeColor }}>
                      {chk.status}
                    </div>
                  </div>
                </div>
              );
            };

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
                {/* Summary bar */}
                <div style={{
                  border: `1px solid ${overall === 'PASS' ? '#a5d6a7' : '#ef9a9a'}`,
                  borderRadius: '4px',
                  background: overall === 'PASS' ? '#f4faf0' : '#fff8f8',
                  padding: '6px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: overall === 'PASS' ? '#2e7d32' : '#c62828' }}>
                    Checks: {checks.length}&nbsp;&nbsp;&nbsp; Passed: {passed}&nbsp;&nbsp;&nbsp; Failed: {failed}
                  </div>
                  <div style={{
                    background: overall === 'PASS' ? '#e8f5e9' : '#ffebee',
                    border: `1px solid ${overall === 'PASS' ? '#a5d6a7' : '#ef9a9a'}`,
                    borderRadius: '4px', padding: '2px 14px',
                    fontSize: '11px', fontWeight: 700,
                    color: overall === 'PASS' ? '#2e7d32' : '#c62828',
                  }}>
                    {overall}
                  </div>
                </div>

                {/* 2-column check card grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {checks.map(checkCard)}
                </div>
              </div>
            );
          })()}
        </div>{/* END scrollable content */}

        {/* ── Fixed Bottom Bar (green top line) ────────────────────────────── */}
        <div
          style={{
            height: '20px',
            background: '#ffffff',
            borderTop: '1px solid #90AF13',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '4px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" style={{ display: 'block', opacity: 0.5 }}>
            <circle cx="8.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="5.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="8.5" cy="5.5" r="0.9" fill="#555555" />
            <circle cx="2.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="5.5" cy="5.5" r="0.9" fill="#555555" />
            <circle cx="8.5" cy="2.5" r="0.9" fill="#555555" />
          </svg>
        </div>
      </div>{/* END dialog shell */}
    </div>
  );
};
