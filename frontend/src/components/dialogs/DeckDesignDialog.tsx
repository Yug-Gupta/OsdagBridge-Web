/**
 * Deck Design dialog for OsdagBridge Web.
 * Recreates osdagbridge.desktop.ui.dialogs.deck_design.DeckDesign
 */

import React, { useEffect } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { mockDeckDesignData } from '../../mock/mockOutputData';

export const DeckDesignDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isDeckDesignModalOpen);
  const setOpen = useBridgeStore((s) => s.setDeckDesignModalOpen);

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

  const { properties, reinforcement, utilizations, designCheckText } = mockDeckDesignData;

  const renderPropertyRow = (label: string, value: string | number) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 0',
        gap: '12px',
      }}
    >
      <span style={{ fontSize: '11px', color: '#222222', fontWeight: 500, whiteSpace: 'nowrap' }}>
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
          border: '1.5px solid #222222',
          borderRadius: '5px',
          padding: '2px 8px',
          fontSize: '11px',
          fontWeight: 500,
          color: '#1a1a1a',
          textAlign: 'center',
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
      aria-label="Deck Design"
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
          width: '1080px',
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
        {/* ── Custom Title Bar (Fixed Header) ─────────────────────────────── */}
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
              Deck Design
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

        {/* ── Dialog Body (Scrollable container) ────────────────────────────── */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '14px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            background: '#ffffff',
          }}
        >
          {/* ── Card 1: Deck Properties ───────────────────────────────────── */}
          <div
            style={{
              border: '1px solid #c8c8c8',
              borderRadius: '6px',
              padding: '12px 16px',
              background: '#ffffff',
              width: '450px',
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
              Deck Properties:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {renderPropertyRow('Grade of Material:', properties.deck_grade)}
              {renderPropertyRow('Thickness (mm):', properties.deck_thickness)}
              {renderPropertyRow('Deck Overhang (mm):', properties.deck_overhang)}
            </div>
          </div>

          {/* ── Card 2: Reinforcement Details ─────────────────────────────── */}
          <div
            style={{
              border: '1px solid #c8c8c8',
              borderRadius: '6px',
              padding: '12px 16px',
              background: '#ffffff',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
              Reinforcement Details:
            </div>
            <div style={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', background: '#ffffff' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    {['Position', 'Material Yield Strength (MPa)', 'Diameter (mm)', 'Spacing (mm)', 'Clear Cover (mm)', 'Area (mm²)'].map((h, i) => (
                      <th
                        key={h}
                        style={{
                          borderBottom: '1px solid #dcdcdc',
                          borderRight: i < 5 ? '1px solid #e0e0e0' : 'none',
                          padding: '7px 10px',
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
                  {reinforcement.map((row, idx) => (
                    <tr
                      key={row.position}
                      style={{
                        borderBottom: idx < reinforcement.length - 1 ? '1px solid #e8e8e8' : 'none',
                      }}
                    >
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #e8e8e8' }}>
                        {row.position}
                      </td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #e8e8e8' }}>
                        {row.yieldStrength}
                      </td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #e8e8e8' }}>
                        {row.diameter}
                      </td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #e8e8e8' }}>
                        {row.spacing}
                      </td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a', borderRight: '1px solid #e8e8e8' }}>
                        {row.clearCover}
                      </td>
                      <td style={{ padding: '7px 10px', textAlign: 'center', color: '#1a1a1a' }}>
                        {row.area}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Card 3: Utilization Summary ───────────────────────────────── */}
          <div
            style={{
              border: '1px solid #c8c8c8',
              borderRadius: '6px',
              padding: '14px 18px',
              background: '#ffffff',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '12px' }}>
              Utilization Summary:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {utilizations.map((item) => {
                // Track represents 0 to 150%; 100% threshold mark is at (100 / 150) * 100% = 66.67%
                const fillWidth = Math.min((item.percent / 150) * 100, 100);
                return (
                  <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#222222', fontWeight: 500 }}>
                      {item.label}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          flex: 1,
                          height: '7px',
                          background: '#e0e0e0',
                          borderRadius: '4px',
                          position: 'relative',
                          overflow: 'visible',
                        }}
                      >
                        {/* Fill bar */}
                        <div
                          style={{
                            width: `${fillWidth}%`,
                            height: '100%',
                            background: '#8ca624',
                            borderRadius: fillWidth >= 100 ? '4px' : '4px 0 0 4px',
                            transition: 'width 0.2s ease',
                          }}
                        />
                        {/* 100% Limit Tick Mark */}
                        <div
                          style={{
                            position: 'absolute',
                            left: '66.67%',
                            top: '-2px',
                            bottom: '-2px',
                            width: '2px',
                            background: '#1a1a1a',
                            borderRadius: '1px',
                            zIndex: 2,
                          }}
                          title="100% Limit"
                        />
                      </div>
                      <span
                        style={{
                          width: '38px',
                          textAlign: 'right',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#1a1a1a',
                          flexShrink: 0,
                        }}
                      >
                        {item.percent}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Card 4: Design Check ─────────────────────────────────────── */}
          <div
            style={{
              border: '1px solid #c8c8c8',
              borderRadius: '6px',
              padding: '14px 18px',
              background: '#ffffff',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
              Design Check:
            </div>
            <div
              style={{
                maxHeight: '260px',
                overflowY: 'auto',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                padding: '10px 14px',
                background: '#ffffff',
              }}
            >
              <pre
                style={{
                  margin: 0,
                  fontFamily: 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
                  fontSize: '11.5px',
                  lineHeight: '1.65',
                  color: '#1a1a1a',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {designCheckText}
              </pre>
            </div>
          </div>
        </div>

        {/* ── Fixed Footer / Bottom Bar ───────────────────────────────────── */}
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
            userSelect: 'none',
            boxSizing: 'border-box',
          }}
        >
          {/* Resize grip dots matching desktop Qt window */}
          <svg width="10" height="10" viewBox="0 0 10 10" style={{ display: 'block', opacity: 0.5 }} aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="5.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="8.5" cy="5.5" r="0.9" fill="#555555" />
            <circle cx="2.5" cy="8.5" r="0.9" fill="#555555" />
            <circle cx="5.5" cy="5.5" r="0.9" fill="#555555" />
            <circle cx="8.5" cy="2.5" r="0.9" fill="#555555" />
          </svg>
        </div>
      </div>
    </div>
  );
};
