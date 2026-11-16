/**
 * Transverse Member Design popup dialog for OsdagBridge Web.
 * Recreates osdagbridge.desktop.ui.dialogs.transverse_design.TransverseDesign
 */

import React, { useState, useEffect } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { mockTransverseDesignData } from '../../mock/mockOutputData';

const GIRDER_OPTIONS = ['G1-G2', 'G2-G3', 'G3-G4'];
const LOAD_OPTIONS = ['Envelope', 'SW', 'DL + LL', 'BASIC_1', 'BASIC_2', 'BASIC_3'];

export const TransverseMemberDesignDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isTransverseDesignModalOpen);
  const setOpen = useBridgeStore((s) => s.setTransverseDesignModalOpen);

  const [activeTab, setActiveTab] = useState<'crossbracing' | 'endDiaphragm'>('crossbracing');
  const [selectedGirder, setSelectedGirder] = useState<string>('G1-G2');
  const [selectedLoadCase, setSelectedLoadCase] = useState<string>('Envelope');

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

  const currentData = activeTab === 'crossbracing'
    ? mockTransverseDesignData.crossbracing
    : mockTransverseDesignData.endDiaphragm;

  const inp = currentData.inputs;
  const sp = currentData.sectionProps;
  const results = currentData.results;

  // ── Helper: Render read-only text input field for Section Inputs ──────────
  const renderInputField = (label: string, value: string | number) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 0',
        gap: '8px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <span
        style={{
          fontSize: '11px',
          color: '#222222',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          flex: '1 1 auto',
          minWidth: 0,
        }}
        title={label}
      >
        {label}
      </span>
      <input
        type="text"
        readOnly
        value={String(value)}
        title={String(value)}
        style={{
          width: '135px',
          height: '24px',
          background: '#ffffff',
          border: '1px solid #8c8c8c',
          borderRadius: '4px',
          padding: '2px 8px',
          fontSize: '11px',
          fontWeight: 500,
          color: '#1a1a1a',
          outline: 'none',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      />
    </div>
  );

  // ── Helper: Render checkbox row ───────────────────────────────────────────
  const renderCheckboxRow = (label: string, checked: boolean) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '3px 0',
        gap: '6px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <span style={{ fontSize: '11px', color: '#222222', fontWeight: 500 }}>
        {label}
      </span>
      <input
        type="checkbox"
        readOnly
        checked={checked}
        style={{
          accentColor: '#8ca624',
          width: '14px',
          height: '14px',
          cursor: 'default',
        }}
      />
    </div>
  );

  // ── Helper: Render small property field (label + compact input) ───────────
  const renderPropField = (label: string, value: string | number) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '5px',
        padding: '1.5px 0',
        minWidth: 0,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <span
        style={{
          fontSize: '10px',
          color: '#333333',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          flexShrink: 1,
        }}
        title={label}
      >
        {label}
      </span>
      <input
        type="text"
        readOnly
        value={String(value)}
        title={String(value)}
        style={{
          width: '50px',
          height: '21px',
          background: '#ffffff',
          border: '1px solid #8c8c8c',
          borderRadius: '4px',
          padding: '1px 2px',
          fontSize: '10.5px',
          fontWeight: 500,
          color: '#1a1a1a',
          textAlign: 'center',
          outline: 'none',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      />
    </div>
  );

  // ── Helper: Render Double-Angle T-Section Preview SVG ─────────────────────
  const renderDoubleAngleSvg = () => (
    <svg width="135" height="100" viewBox="0 0 135 100" style={{ overflow: 'visible', flexShrink: 0 }}>
      {/* Dimension: t = 10 mm (above left angle flange) */}
      <text x="32" y="13" fill="#8ca624" fontSize="9" fontWeight="600" textAnchor="middle">
        t = 10 mm
      </text>
      {/* Green inward arrows for thickness */}
      <polygon points="24,18 24,22 27,20" fill="#8ca624" />
      <polygon points="36,18 36,22 33,20" fill="#8ca624" />
      <line x1="30" y1="16" x2="30" y2="24" stroke="#8ca624" strokeWidth="0.8" />

      {/* Dimension: H = 100 mm (left side of vertical leg) */}
      <text x="20" y="56" fill="#8ca624" fontSize="9" fontWeight="600" textAnchor="end">
        H = 100 mm
      </text>
      <line x1="24" y1="34" x2="24" y2="76" stroke="#8ca624" strokeWidth="1" />
      <polygon points="22,36 26,36 24,32" fill="#8ca624" />
      <polygon points="22,74 26,74 24,78" fill="#8ca624" />

      {/* Double Angle Section (back-to-back with small gap) */}
      {/* Left Angle: horizontal flange x=28 to 67 (y=32 to 37), vertical leg x=62 to 67 (y=37 to 78) */}
      <path
        d="M 28 32 L 67 32 L 67 78 L 62 78 L 62 37 L 28 37 Z"
        fill="#ffffff"
        stroke="#1e1e1e"
        strokeWidth="1.5"
      />
      {/* Right Angle: horizontal flange x=69 to 108 (y=32 to 37), vertical leg x=69 to 74 (y=37 to 78) */}
      <path
        d="M 69 32 L 108 32 L 108 37 L 74 37 L 74 78 L 69 78 Z"
        fill="#ffffff"
        stroke="#1e1e1e"
        strokeWidth="1.5"
      />

      {/* Dimension: W = 200 mm (below angles) */}
      <line x1="28" y1="87" x2="108" y2="87" stroke="#8ca624" strokeWidth="1" />
      <polygon points="32,85 32,89 28,87" fill="#8ca624" />
      <polygon points="104,85 104,89 108,87" fill="#8ca624" />
      <text x="68" y="97" fill="#8ca624" fontSize="9" fontWeight="600" textAnchor="middle">
        W = 200 mm
      </text>
    </svg>
  );

  // ── Helper: Render a Section Properties Card (Bracing / Top Chord / Bottom Chord) ──
  const renderSectionCard = (title: string) => (
    <div
      style={{
        border: '1px solid #dcdcdc',
        borderRadius: '6px',
        padding: '8px 12px',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '2px' }}>
        {title}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '135px repeat(3, minmax(95px, 1fr))',
          gap: '8px',
          alignItems: 'center',
          width: '100%',
          minWidth: 0,
        }}
      >
        {/* Col 1: Section preview SVG */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minWidth: 0, overflow: 'hidden' }}>
          {renderDoubleAngleSvg()}
        </div>

        {/* Col 2: Dimensions */}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {renderPropField('L (m)', sp.geo.L)}
          {renderPropField('H (m)', sp.geo.H)}
          {renderPropField('B (m)', sp.geo.B)}
          {renderPropField('tw (m)', sp.geo.tw)}
          {renderPropField('tf (m)', sp.geo.tf)}
          {renderPropField('rz (cm)', sp.geo.rz)}
        </div>

        {/* Col 3: Section Properties */}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {renderPropField('M (Kg/m)', sp.props.M)}
          {renderPropField('A (cm²)', sp.props.A)}
          {renderPropField('Iz (cm⁴)', sp.props.Iz)}
          {renderPropField('Iv (cm⁴)', sp.props.Iv)}
          {renderPropField('rv (cm)', sp.props.rv)}
        </div>

        {/* Col 4: Moduli */}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {renderPropField('Zz (cm³)', sp.moduli.Zz)}
          {renderPropField('Zv (cm³)', sp.moduli.Zv)}
          {renderPropField('Zuz (cm³)', sp.moduli.Zuz)}
          {renderPropField('Zuv (cm³)', sp.moduli.Zuv)}
        </div>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Transverse Member Design"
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
      {/* Dialog Shell */}
      <div
        style={{
          width: '1100px',
          maxWidth: '96vw',
          height: '88vh',
          maxHeight: '800px',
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
        {/* ── Custom Title Bar (green bottom line) ──────────────────────────── */}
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
            boxSizing: 'border-box',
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
              Transverse Member Design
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
          {/* ── Top Control Cards (Select Girder & Load Combination) ──────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {/* Select Girder Card */}
            <div
              style={{
                border: '1px solid #c8c8c8',
                borderRadius: '6px',
                padding: '6px 12px 10px 12px',
                background: '#ffffff',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>
                Select Girder
              </div>
              <select
                value={selectedGirder}
                onChange={(e) => setSelectedGirder(e.target.value)}
                style={{
                  width: '100%',
                  height: '26px',
                  background: '#ffffff',
                  border: '1.5px solid #222222',
                  borderRadius: '5px',
                  padding: '2px 8px',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  color: '#1a1a1a',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              >
                {GIRDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>{g}</option>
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
                  height: '26px',
                  background: '#ffffff',
                  border: '1.5px solid #222222',
                  borderRadius: '5px',
                  padding: '2px 8px',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  color: '#1a1a1a',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              >
                {LOAD_OPTIONS.map((lc) => (
                  <option key={lc} value={lc}>{lc}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ── Tab Bar ─────────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid #c8c8c8', marginTop: '2px' }}>
            {[
              { id: 'crossbracing', label: 'Crossbracing' },
              { id: 'endDiaphragm', label: 'End Diaphragm' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    padding: '7px 24px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: active ? '#90AF13' : '#ffffff',
                    color: active ? '#ffffff' : '#3a3a3a',
                    border: active ? '1px solid #90AF13' : '1px solid #c8c8c8',
                    borderBottom: active ? 'none' : '1px solid #c8c8c8',
                    borderRadius: '4px 4px 0 0',
                    marginBottom: '-1px',
                    zIndex: active ? 1 : 0,
                    transition: 'all 0.12s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>{/* END fixed header area */}

        {/* ── Scrollable Tab Content Frame ─────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'auto',
            borderTop: 'none',
            padding: '14px',
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
            {/* Card 1: Top Bracing Schematic Card (Responsive SVG) */}
            <div
              style={{
                border: '1px solid #c8c8c8',
                borderRadius: '6px',
                padding: '12px 14px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '880px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <svg width="100%" height="150" viewBox="0 0 700 150" style={{ overflow: 'visible', maxWidth: '680px' }}>
                {/* Left Girder (I-beam) */}
                <rect x="180" y="24" width="44" height="7" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />
                <rect x="199" y="31" width="6" height="88" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />
                <rect x="180" y="119" width="44" height="7" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />

                {/* Right Girder (I-beam) */}
                <rect x="476" y="24" width="44" height="7" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />
                <rect x="495" y="31" width="6" height="88" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />
                <rect x="476" y="119" width="44" height="7" fill="#ffffff" stroke="#1e1e1e" strokeWidth="1.8" />

                {/* Top Chord connecting G1 and G2 webs */}
                <line x1="205" y1="42" x2="495" y2="42" stroke="#1e1e1e" strokeWidth="2.2" />

                {/* Bottom Chord connecting G1 and G2 webs */}
                <line x1="205" y1="108" x2="495" y2="108" stroke="#1e1e1e" strokeWidth="2.2" />

                {/* Diagonal 1 (Top Left to Bottom Right) */}
                <line x1="205" y1="42" x2="495" y2="108" stroke="#1e1e1e" strokeWidth="2" />

                {/* Diagonal 2 (Bottom Left to Top Right) */}
                <line x1="205" y1="108" x2="495" y2="42" stroke="#1e1e1e" strokeWidth="2" />

                {/* Labels */}
                <text x="202" y="142" fill="#8ca624" fontSize="11" fontWeight="700" textAnchor="middle">
                  Girder G1
                </text>
                <text x="498" y="142" fill="#8ca624" fontSize="11" fontWeight="700" textAnchor="middle">
                  Girder G2
                </text>
                <text x="350" y="144" fill="#8ca624" fontSize="12" fontWeight="700" textAnchor="middle">
                  {currentData.schematicLabel}
                </text>
              </svg>
            </div>

            {/* Card 2: 2-Column Section Inputs & Properties */}
            <div
              style={{
                display: 'flex',
                gap: '14px',
                alignItems: 'flex-start',
                width: '100%',
                minWidth: '880px',
                boxSizing: 'border-box',
              }}
            >
              {/* Left Column: Section Inputs Card */}
              <div
                style={{
                  flex: '0 0 360px',
                  width: '360px',
                  minWidth: '360px',
                  maxWidth: '360px',
                  border: '1px solid #c8c8c8',
                  borderRadius: '6px',
                  padding: '12px 14px',
                  background: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                }}
              >
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '6px' }}>
                  Section Inputs:
                </div>

                {renderInputField('Design:', inp.design)}
                {activeTab === 'crossbracing' ? (
                  <>
                    {renderInputField('No. of Crossbracing:', (inp as any).no_of_cb)}
                    {renderInputField('Type of Bracing:', inp.bracing_type)}
                    {renderInputField('Type of Connection:', inp.connection_type)}
                    {renderInputField('Bracing Section Type:', inp.bracing_section_type)}
                    {renderInputField('Bracing Section Designation:', inp.bracing_section_designation)}
                    {renderCheckboxRow('Top Chord', inp.top_chord_enabled)}
                    {renderInputField('Top Chord Section Type:', inp.top_chord_section_type)}
                    {renderInputField('Top Chord Section Designation:', inp.top_chord_section_designation)}
                    {renderCheckboxRow('Bottom Chord', inp.bottom_chord_enabled)}
                    {renderInputField('Bottom Chord Section Type:', inp.bottom_chord_section_type)}
                    {renderInputField('Bottom Chord Section Designation:', inp.bottom_chord_section_designation)}
                    {renderInputField('Spacing:', (inp as any).spacing)}
                  </>
                ) : (
                  <>
                    {renderInputField('Type:', (inp as any).type)}
                    {renderInputField('No. of End-Diaphragms:', (inp as any).no_of_ed)}
                    {renderInputField('Type of Connection:', inp.connection_type)}
                    {renderInputField('Type of Bracing:', inp.bracing_type)}
                    {renderInputField('Bracing Section Type:', inp.bracing_section_type)}
                    {renderInputField('Bracing Section Designation:', inp.bracing_section_designation)}
                    {renderCheckboxRow('Top Chord', inp.top_chord_enabled)}
                    {renderInputField('Top Chord Section Type:', inp.top_chord_section_type)}
                    {renderInputField('Top Chord Section Designation:', inp.top_chord_section_designation)}
                    {renderCheckboxRow('Bottom Chord', inp.bottom_chord_enabled)}
                    {renderInputField('Bottom Chord Section Type:', inp.bottom_chord_section_type)}
                    {renderInputField('Bottom Chord Section Designation:', inp.bottom_chord_section_designation)}
                  </>
                )}
              </div>

              {/* Right Column: 3 Stacked Section Properties Cards */}
              <div
                style={{
                  flex: '1 1 500px',
                  minWidth: '500px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  boxSizing: 'border-box',
                }}
              >
                {renderSectionCard(activeTab === 'crossbracing' ? 'Bracing' : 'End Diaphragm')}
                {renderSectionCard('Top Chord')}
                {renderSectionCard('Bottom Chord')}
              </div>
            </div>

            {/* Card 3: Design Check Results Table */}
            <div
              style={{
                border: '1px solid #c8c8c8',
                borderRadius: '6px',
                padding: '12px 14px',
                background: '#ffffff',
                minWidth: '880px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
                Design Check Results:
              </div>

              <div style={{ maxHeight: '240px', overflowY: 'auto', border: '1px solid #707070', borderRadius: '2px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', background: '#ffffff' }}>
                  <thead>
                    <tr style={{ background: '#f0f0f0', position: 'sticky', top: 0, zIndex: 2 }}>
                      {['Member', 'Force Type', 'Force (kN)', 'Section', 'Connection', 'λ (slend.)', 'Capacity (kN)', 'Utilization Ratio', 'Status'].map((h, i) => (
                        <th
                          key={h}
                          style={{
                            borderBottom: '1.5px solid #707070',
                            borderRight: i < 8 ? '1px solid #707070' : 'none',
                            padding: '6px 8px',
                            fontWeight: 700,
                            color: '#1a1a1a',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid #707070',
                          background: '#ffffff',
                        }}
                      >
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {row.member}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'left', color: '#1a1a1a', borderRight: '1px solid #707070', paddingLeft: '10px' }}>
                          {row.forceType}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {typeof row.force === 'number' ? row.force.toFixed(3) : row.force}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {row.section}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {row.connection}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {row.slenderness}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {typeof row.capacity === 'number' ? row.capacity.toFixed(2) : row.capacity}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #707070' }}>
                          {typeof row.ur === 'number' ? row.ur.toFixed(3) : row.ur}
                        </td>
                        <td style={{ padding: '4px 8px', textAlign: 'center', color: '#2e7d32', fontWeight: 700 }}>
                          {row.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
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
