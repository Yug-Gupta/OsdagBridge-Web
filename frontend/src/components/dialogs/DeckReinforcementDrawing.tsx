/**
 * DeckReinforcementDrawing.tsx
 *
 * Map reinforcement rows to bar positions and dimension labels in a schematic SVG.
 * Desktop reference: ui/dialogs/deck_design.py (DeckReinforcementCADWidget).
 */

import React from 'react';
import { drawingColors } from '../../types/outputDialogs';
import type { DeckDesignSummaryData, DeckReinforcementRow } from '../../types/outputDialogs';

const MARKER_COLOR = '#99a850';
const DECK_DRAWING_LABEL = 'Girder CL';
const DECK_DRAWING_UNAVAILABLE = 'Deck thickness unavailable';

interface DeckReinforcementDrawingProps {
  summary: DeckDesignSummaryData;
}

export const parseDeckNumber = (value: number | string | null | undefined): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value ?? '').replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatDeckNumber = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(1);

const formatRebar = (row: DeckReinforcementRow | null): string => {
  if (!row) return '';
  const diameter = parseDeckNumber(row.diameter);
  const spacing = parseDeckNumber(row.spacing);
  if (diameter <= 0 || spacing <= 0) return '';
  return `${formatDeckNumber(diameter)} mm @ ${formatDeckNumber(spacing)} mm`;
};

const calloutOffsets: Record<
  'T1' | 'T2' | 'T3' | 'B1' | 'B2',
  number
> = {
  T1: 35,
  T2: 55,
  T3: 35,
  B1: 35,
  B2: 25,
};

const calloutLabelOffsets: Record<
  'T1' | 'T2' | 'T3' | 'B1' | 'B2',
  number
> = {
  T1: 40,
  T2: 0,
  T3: 20,
  B1: 0,
  B2: 21,
};

/** Draws the slab section and positions dimension callouts from the reinforcement schedule. */
export const DeckReinforcementDrawing: React.FC<
  DeckReinforcementDrawingProps
> = ({ summary }) => {
  const thickness = parseDeckNumber(summary.properties.deckThickness);
  if (thickness <= 0) {
    return (
      <div
        role="status"
        className="flex h-full min-h-[220px] items-center justify-center text-[11px] text-muted"
      >
        {DECK_DRAWING_UNAVAILABLE}
      </div>
    );
  }

  const topRow =
    summary.reinforcement.find((row) => row.id === 'top') ?? null;
  const bottomRow =
    summary.reinforcement.find((row) => row.id === 'bottom') ?? null;
  const overhangRow = summary.hasOverhang
    ? summary.reinforcement.find((row) => row.id === 'overhang') ?? null
    : null;
  const longitudinalRow = summary.longitudinalReinforcement;

  const topCover = parseDeckNumber(topRow?.clearCover);
  const bottomCover = parseDeckNumber(bottomRow?.clearCover);
  const topDiameter = parseDeckNumber(topRow?.diameter);
  const bottomDiameter = parseDeckNumber(bottomRow?.diameter);
  const overhang = parseDeckNumber(summary.properties.deckOverhang);

  const slabLeft = 76;
  const slabRight = 452;
  const slabTop = 104;
  const slabHeight = 82;
  const slabBottom = slabTop + slabHeight;
  const availableWidth = slabRight - slabLeft;
  const supportX = slabLeft + availableWidth * 0.28;
  const barStartX = slabLeft + 10;
  const barEndX = slabRight - 10;
  const barBendX = barStartX;
  const legLength = Math.min(12, slabHeight * 0.15);

  // Scale bar centre depths to the SVG height, then clamp them so both layers remain visible.
  const topOffset = Math.max(
    8,
    Math.min(
      slabHeight * 0.28,
      ((topCover + topDiameter / 2) / thickness) * slabHeight,
    ),
  );
  const bottomOffset = Math.max(
    8,
    Math.min(
      slabHeight * 0.28,
      ((bottomCover + bottomDiameter / 2) / thickness) * slabHeight,
    ),
  );
  const topY = slabTop + topOffset;
  const bottomY = slabBottom - bottomOffset;

  const markerStartX = barStartX + 10;
  const markerXs = Array.from(
    { length: 4 },
    (_, index) => markerStartX + (index * (barEndX - markerStartX)) / 3,
  );

  const slabZigzagTop = slabTop + slabHeight * 0.38;
  const slabZigzagUpper = slabTop + slabHeight * 0.5;
  const slabZigzagLower = slabTop + slabHeight * 0.62;
  const slabZigzagBottom = slabTop + slabHeight * 0.7;
  const slabPath = [
    `M ${slabLeft} ${slabTop}`,
    `H ${slabRight}`,
    `V ${slabZigzagTop}`,
    `L ${slabRight + 7} ${slabZigzagUpper}`,
    `L ${slabRight - 5} ${slabZigzagLower}`,
    `L ${slabRight} ${slabZigzagBottom}`,
    `V ${slabBottom}`,
    `H ${slabLeft}`,
    'Z',
  ].join(' ');

  const stemHeight = 26;
  const flangeWidth = 64;
  const flangeHeight = 5;
  const stemTopY = slabBottom + flangeHeight;
  const stemBottomY = stemTopY + stemHeight;

  const coverArrowX = slabRight - 18;
  const depthX1 = slabRight + 30;
  const depthX2 = slabRight + 72;

  const callouts = [
    {
      id: 'T1' as const,
      x: slabLeft + availableWidth * 0.36,
      y: topY,
      side: 'top' as const,
      details: formatRebar(topRow),
    },
    {
      id: 'T2' as const,
      x: slabLeft + availableWidth * 0.1,
      y: topY,
      side: 'top' as const,
      details: formatRebar(overhangRow),
    },
    {
      id: 'T3' as const,
      x: slabLeft + availableWidth * 0.73,
      y: topY,
      side: 'top' as const,
      details: formatRebar(longitudinalRow),
    },
    {
      id: 'B1' as const,
      x: slabLeft + availableWidth * 0.67,
      y: bottomY,
      side: 'bottom' as const,
      details: formatRebar(longitudinalRow),
    },
    {
      id: 'B2' as const,
      x: slabLeft + availableWidth * 0.45,
      y: bottomY,
      side: 'bottom' as const,
      details: formatRebar(bottomRow),
    },
  ];

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-hidden bg-surface">
      <svg
        role="img"
        aria-label="Deck reinforcement schematic"
        viewBox="48 18 505 253"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
      >
        <title>Deck reinforcement schematic</title>
        <defs>
          <marker
            id="deck-dimension-arrow"
            viewBox="0 0 8 8"
            refX="4"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 8 4 L 0 8 Z" fill={drawingColors.dimension} />
          </marker>
        </defs>

        <path
          d={slabPath}
          fill="var(--bg-grouped)"
          stroke="currentColor"
          strokeWidth="1.2"
        />

        <line
          x1={barStartX}
          y1={topY}
          x2={barEndX}
          y2={topY}
          stroke="#85877a"
          strokeWidth="3"
        />
        <line
          x1={barBendX}
          y1={topY}
          x2={barBendX}
          y2={Math.min(slabBottom, topY + legLength)}
          stroke="#85877a"
          strokeWidth="3"
        />
        <line
          x1={barStartX}
          y1={bottomY}
          x2={barEndX}
          y2={bottomY}
          stroke="#85877a"
          strokeWidth="3"
        />
        <line
          x1={barBendX}
          y1={Math.max(slabTop, bottomY - legLength)}
          x2={barBendX}
          y2={bottomY}
          stroke="#85877a"
          strokeWidth="3"
        />

        {markerXs.map((x, index) => (
          <g key={`marker-${index}`}>
            <circle cx={x} cy={topY} r="2.4" fill={MARKER_COLOR} />
            <circle cx={x} cy={bottomY} r="2.4" fill={MARKER_COLOR} />
          </g>
        ))}

        <rect
          x={supportX - flangeWidth / 2}
          y={slabBottom}
          width={flangeWidth}
          height={flangeHeight}
          fill="#666666"
        />
        <line
          x1={supportX}
          y1={stemTopY}
          x2={supportX}
          y2={stemBottomY}
          stroke="#666666"
          strokeWidth="5"
        />
        <polyline
          points={[
            `${supportX - 14} ${stemBottomY + 7}`,
            `${supportX - 5} ${stemBottomY + 7}`,
            `${supportX + 1} ${stemBottomY - 1}`,
            `${supportX + 6} ${stemBottomY + 12}`,
            `${supportX + 15} ${stemBottomY + 7}`,
          ].join(' ')}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />

        <line
          x1={supportX}
          y1={slabTop - 15}
          x2={supportX}
          y2={stemBottomY - 30}
          stroke="currentColor"
          strokeDasharray="4 3"
          strokeWidth="1"
        />
        <text
          x={supportX}
          y={slabTop - 20}
          textAnchor="middle"
          fontSize="7"
          fill="currentColor"
        >
          {DECK_DRAWING_LABEL}
        </text>

        <line
          x1={coverArrowX}
          y1={slabTop}
          x2={coverArrowX}
          y2={topY}
          stroke={drawingColors.dimension}
          strokeWidth="1"
          markerStart="url(#deck-dimension-arrow)"
          markerEnd="url(#deck-dimension-arrow)"
        />
        <text
          x={slabRight - 24}
          y={(slabTop + topY) / 2 + 2}
          textAnchor="end"
          fontSize="7"
          fill={drawingColors.dimension}
        >
          {topRow ? `${formatDeckNumber(topCover)} mm` : '—'}
        </text>

        <line
          x1={coverArrowX}
          y1={bottomY}
          x2={coverArrowX}
          y2={slabBottom}
          stroke={drawingColors.dimension}
          strokeWidth="1"
          markerStart="url(#deck-dimension-arrow)"
          markerEnd="url(#deck-dimension-arrow)"
        />
        <text
          x={slabRight - 24}
          y={(bottomY + slabBottom) / 2 + 2}
          textAnchor="end"
          fontSize="7"
          fill={drawingColors.dimension}
        >
          {bottomRow ? `${formatDeckNumber(bottomCover)} mm` : '—'}
        </text>

        <line
          x1={slabRight}
          y1={slabTop}
          x2={depthX1}
          y2={slabTop}
          stroke={drawingColors.dimension}
          strokeWidth="1"
        />
        <line
          x1={slabRight}
          y1={bottomY}
          x2={depthX1}
          y2={bottomY}
          stroke={drawingColors.dimension}
          strokeWidth="1"
        />
        <line
          x1={depthX1}
          y1={slabTop}
          x2={depthX1}
          y2={bottomY}
          stroke={drawingColors.dimension}
          strokeWidth="1"
          markerStart="url(#deck-dimension-arrow)"
          markerEnd="url(#deck-dimension-arrow)"
        />
        <text
          x={depthX1}
          y={slabTop - 8}
          textAnchor="middle"
          fontSize="7"
          fill={drawingColors.dimension}
        >
          {formatDeckNumber(summary.drawing.bottomEffectiveDepth)} mm
        </text>

        <line
          x1={slabRight}
          y1={topY}
          x2={depthX2}
          y2={topY}
          stroke={drawingColors.dimension}
          strokeWidth="1"
        />
        <line
          x1={slabRight}
          y1={slabBottom}
          x2={depthX2}
          y2={slabBottom}
          stroke={drawingColors.dimension}
          strokeWidth="1"
        />
        <line
          x1={depthX2}
          y1={topY}
          x2={depthX2}
          y2={slabBottom}
          stroke={drawingColors.dimension}
          strokeWidth="1"
          markerStart="url(#deck-dimension-arrow)"
          markerEnd="url(#deck-dimension-arrow)"
        />
        <text
          x={depthX2}
          y={slabBottom + 14}
          textAnchor="middle"
          fontSize="7"
          fill={drawingColors.dimension}
        >
          {formatDeckNumber(summary.drawing.topEffectiveDepth)} mm
        </text>

        {summary.hasOverhang && overhang > 0 ? (
          <g>
            <line
              x1={slabLeft}
              y1={slabBottom}
              x2={slabLeft}
              y2={slabBottom + 62}
              stroke={drawingColors.dimension}
              strokeWidth="1"
            />
            <line
              x1={supportX}
              y1={slabBottom + 37}
              x2={supportX}
              y2={slabBottom + 62}
              stroke={drawingColors.dimension}
              strokeWidth="1"
            />
            <line
              x1={slabLeft}
              y1={slabBottom + 62}
              x2={supportX}
              y2={slabBottom + 62}
              stroke={drawingColors.dimension}
              strokeWidth="1"
              markerStart="url(#deck-dimension-arrow)"
              markerEnd="url(#deck-dimension-arrow)"
            />
            <text
              x={(slabLeft + supportX) / 2}
              y={slabBottom + 56}
              textAnchor="middle"
              fontSize="7"
              fill={drawingColors.dimension}
            >
              {formatDeckNumber(overhang)} mm
            </text>
          </g>
        ) : null}

        {callouts.map((callout) => {
          if (!callout.details) return null;
          const outsideY =
            callout.side === 'top'
              ? slabTop - calloutOffsets[callout.id]
              : slabBottom + calloutOffsets[callout.id];
          const labelX =
            callout.x + calloutLabelOffsets[callout.id];

          return (
            <g key={callout.id}>
              <line
                x1={callout.x}
                y1={callout.y}
                x2={callout.x}
                y2={outsideY}
                stroke={drawingColors.pointer}
                strokeDasharray="3 2"
                strokeWidth="1"
              />
              <circle
                cx={callout.x}
                cy={outsideY}
                r="3"
                fill={drawingColors.pointer}
              />
              <text
                x={labelX}
                y={
                  callout.side === 'top'
                    ? outsideY + 4
                    : outsideY - 6
                }
                textAnchor="middle"
                fontSize="8"
                fill={drawingColors.dimension}
              >
                {callout.details}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
