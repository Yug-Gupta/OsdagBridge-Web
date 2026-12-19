/**
 * TransverseBracingDrawing.tsx
 *
 * Render the bracing elevation and section previews as SVG schematics.
 * Desktop reference: ui/dialogs/additional_input/drawings/bracing_layout_cad.py (BracingLayoutCadWidget)
 * and ui/widgets/placeholder_section_preview.py (PlaceholderSectionPreviewWidget).
 */

import React from 'react';
import { OSDAG_BRAND_GREEN, drawingColors } from '../../types/outputDialogs';
import type { TransverseTabSummary } from '../../types/outputDialogs';

interface TransverseBracingDrawingProps {
  data: Pick<
    TransverseTabSummary,
    | 'memberLabel'
    | 'bracingType'
    | 'topChordEnabled'
    | 'bottomChordEnabled'
  >;
  girderPair: string;
}

const parseGirderPair = (girderPair: string): [string, string] => {
  const parts = girderPair
    .split(/\s*(?:-|to)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) return [parts[0], parts[1]];
  return ['G1', 'G2'];
};

const compactMemberLabel = (rawText: string): string => {
  const text = rawText.trim();
  if (!text) return 'B1M1';
  return text.replace(/\s+to\s+/i, ' - ');
};

const labelBox = (
  text: string,
  centerX: number,
  y: number,
  fontSize: number,
  key: string,
) => {
  const boxWidth = Math.max(58, text.length * fontSize * 0.58 + 14);
  const boxHeight = fontSize + 10;
  return (
    <g key={key}>
      <rect
        x={centerX - boxWidth / 2}
        y={y - boxHeight / 2}
        width={boxWidth}
        height={boxHeight}
        rx="4"
        fill="var(--bg-surface)"
        fillOpacity="0.94"
        stroke={drawingColors.dimension}
        strokeWidth="1"
      />
      <text
        x={centerX}
        y={y + fontSize * 0.35}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="700"
        fill={drawingColors.dimension}
      >
        {text}
      </text>
    </g>
  );
};

/** Elevation of the selected girder pair, including active chords and bracing. */
export const TransverseBracingDrawing: React.FC<
  TransverseBracingDrawingProps
> = ({ data, girderPair }) => {
  const [leftGirder, rightGirder] = parseGirderPair(girderPair);

  const xLeft = 160;
  const xRight = 560;
  const yTop = 42;
  const yBottom = 156;
  const flangeWidth = 44;
  const flangeThickness = 8;
  const webWidth = 6;
  const chordOffset = 17;

  const xLeftConnection = xLeft;
  const xRightConnection = xRight;
  const yTopChord = data.topChordEnabled ? yTop + chordOffset : yTop + 14;
  const yBottomChord = data.bottomChordEnabled
    ? yBottom - chordOffset
    : yBottom - 14;

  const isKBracing = /k[\s-]?bracing/i.test(data.bracingType);
  const apexY =
    data.topChordEnabled && !data.bottomChordEnabled ? yTopChord : yBottomChord;

  const memberText = compactMemberLabel(data.memberLabel);

  return (
    <div className="flex h-[170px] w-full items-center justify-center overflow-hidden bg-surface">
      <svg
        role="img"
        aria-label={`Bracing layout schematic for ${girderPair}`}
        viewBox="95 15 530 195"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
      >
        <title>Bracing layout schematic</title>

        {data.topChordEnabled ? (
          <line
            x1={xLeftConnection}
            y1={yTopChord}
            x2={xRightConnection}
            y2={yTopChord}
            stroke="currentColor"
            strokeWidth="2.2"
          />
        ) : null}

        {data.bottomChordEnabled ? (
          <line
            x1={xLeftConnection}
            y1={yBottomChord}
            x2={xRightConnection}
            y2={yBottomChord}
            stroke="currentColor"
            strokeWidth="2.2"
          />
        ) : null}

        {isKBracing ? (
          <>
            <line
              x1={xLeftConnection}
              y1={
                data.topChordEnabled && !data.bottomChordEnabled
                  ? yBottomChord
                  : yTopChord
              }
              x2={(xLeftConnection + xRightConnection) / 2}
              y2={apexY}
              stroke="currentColor"
              strokeWidth="2"
            />
            <line
              x1={xRightConnection}
              y1={
                data.topChordEnabled && !data.bottomChordEnabled
                  ? yBottomChord
                  : yTopChord
              }
              x2={(xLeftConnection + xRightConnection) / 2}
              y2={apexY}
              stroke="currentColor"
              strokeWidth="2"
            />
          </>
        ) : (
          <>
            <line
              x1={xLeftConnection}
              y1={yTopChord}
              x2={xRightConnection}
              y2={yBottomChord}
              stroke="currentColor"
              strokeWidth="2"
            />
            <line
              x1={xLeftConnection}
              y1={yBottomChord}
              x2={xRightConnection}
              y2={yTopChord}
              stroke="currentColor"
              strokeWidth="2"
            />
          </>
        )}

        <g>
          <rect
            x={xLeft - flangeWidth / 2}
            y={yTop}
            width={flangeWidth}
            height={flangeThickness}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x={xLeft - webWidth / 2}
            y={yTop}
            width={webWidth}
            height={yBottom - yTop}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x={xLeft - flangeWidth / 2}
            y={yBottom}
            width={flangeWidth}
            height={flangeThickness}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </g>

        <g>
          <rect
            x={xRight - flangeWidth / 2}
            y={yTop}
            width={flangeWidth}
            height={flangeThickness}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x={xRight - webWidth / 2}
            y={yTop}
            width={webWidth}
            height={yBottom - yTop}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x={xRight - flangeWidth / 2}
            y={yBottom}
            width={flangeWidth}
            height={flangeThickness}
            fill="var(--bg-surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </g>

        {labelBox(`Girder ${leftGirder}`, xLeft, 194, 9, 'left-girder')}
        {labelBox(
          memberText,
          (xLeft + xRight) / 2,
          194,
          11,
          'member-label',
        )}
        {labelBox(`Girder ${rightGirder}`, xRight, 194, 9, 'right-girder')}
      </svg>
    </div>
  );
};

interface TransverseSectionPreviewProps {
  sectionType?: string | null;
  title: string;
  dimensions?: { H: number; W: number; t: number };
}

const familyFromSectionType = (
  sectionType: string | null | undefined,
): 'welded' | 'channel' | 'angle' => {
  const normalized = String(sectionType ?? '').toLowerCase();
  if (normalized.includes('welded')) return 'welded';
  if (normalized.includes('channel')) return 'channel';
  return 'angle';
};

export const TransverseSectionPreview: React.FC<
  TransverseSectionPreviewProps
> = ({ sectionType, title, dimensions }) => {
  const family = familyFromSectionType(sectionType);
  const isDouble = /double/i.test(String(sectionType ?? ''));

  return (
    <div className="flex h-[116px] w-[118px] shrink-0 items-center justify-center overflow-hidden bg-surface">
      <svg
        role="img"
        aria-label={`${title} section preview`}
        viewBox="0 0 130 120"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
      >
        <title>{`${title} section preview`}</title>
        <g
          fill="var(--bg-surface)"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          {family === 'welded' ? (
            <>
              <path d="M 42 18 L 88 18 L 88 25 L 68 25 L 68 88 L 88 88 L 88 95 L 42 95 L 42 88 L 62 88 L 62 25 L 42 25 Z" />
              <line x1="42" y1="25" x2="88" y2="25" />
              <line x1="42" y1="88" x2="88" y2="88" />
            </>
          ) : family === 'channel' ? (
            <>
              <path d="M 46 25 L 56 25 L 56 33 L 51 33 L 51 87 L 56 87 L 56 95 L 46 95 Z" />
              {isDouble ? (
                <path d="M 84 25 L 74 25 L 74 33 L 79 33 L 79 87 L 74 87 L 74 95 L 84 95 Z" />
              ) : null}
            </>
          ) : (
            <>
              <path d="M 62 28 H 22 V 34 H 56 V 94 H 62 Z" />
              {isDouble ? (
                <path d="M 68 28 H 108 V 34 H 74 V 94 H 68 Z" />
              ) : null}
            </>
          )}
        </g>
        {dimensions && family === 'angle' && (
          <g fill="var(--text-sub)" fontSize="9" textAnchor="middle">
            <path d="M22 21h40m-40 -3v6m40 -6v6 M16 30v63m-3 -63h6m-6 63h6 M56 99h12" stroke={OSDAG_BRAND_GREEN} fill="none"/>
            <text x="48" y="16">B = {dimensions.W} mm</text>
            <text x="27" y="69">H = {dimensions.H}</text>
            <text x="65" y="111">t = {dimensions.t} mm</text>
          </g>
        )}
        {!sectionType ? (
          <text
            x="65"
            y="63"
            textAnchor="middle"
            fontSize="7.5"
            fill={drawingColors.pointer}
          >
            No section data available.
          </text>
        ) : null}
      </svg>
    </div>
  );
};
