import { useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { SteelDesignSummaryData } from '../../../services/outputDialogs';
import { dialogSelectClass } from '../OutputDialogControls';

export function useSetupAnalysisPlots() {
  const [component, setComponent] = useState<keyof SteelDesignSummaryData['analysisPlotData']>('major');
  const [scrollMode, setScrollMode] = useState(false);
  const [cursor, setCursor] = useState(0);
  return { component, setComponent, scrollMode, setScrollMode, cursor, setCursor };
}

export function SteelDesignAnalysisTab({ data: d, plots }: { data: SteelDesignSummaryData; plots: ReturnType<typeof useSetupAnalysisPlots> }) {
  const { component, setComponent, scrollMode, setScrollMode, cursor, setCursor } = plots;
  const sa = d.analysisResults;
  const sr = sa.supportReactions;
  const points = d.analysisPlotData[component];
  const span = sa.diagrams.spanLength;
  const firstX = points[0]?.x ?? 0;
  const lastX = points[points.length - 1]?.x ?? firstX;
  const position = Math.min(lastX, Math.max(firstX, cursor));
  const diagrams = useMemo(() => updateAnalysisPlots(points, span), [points, span]);

  function onInteractionModeChanged(scroll: boolean) {
    setScrollMode(scroll);
    setCursor(firstX);
  }

  function onCanvasClick(event: MouseEvent<SVGSVGElement>, left = 18, width = 250) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!scrollMode || !matrix) return;
    event.currentTarget.focus();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    onUserXEntered((point.x - left) * span / width);
  }

  function onKeyPress(event: KeyboardEvent<SVGSVGElement>) {
    if (!scrollMode || !points.length) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const nextIndex = points.findIndex(point => point.x > position);
    const floorIndex = nextIndex < 0 ? points.length - 1 : Math.max(0, nextIndex - 1);
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    setCursor(points[Math.max(0, Math.min(points.length - 1, floorIndex + step))].x);
    event.preventDefault();
  }

  function onUserXEntered(x: number) {
    if (Number.isFinite(x)) setCursor(Math.min(lastX, Math.max(firstX, x)));
  }

  return (
    <div className="grid gap-3 pt-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <ValueFields results={sa} />

      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-surface px-3 pb-2.5 pt-1.5">
            <div className="mb-1.5 text-xs font-semibold">Component</div>
            <select aria-label="Component" value={component} onChange={e => {
                setComponent(e.target.value as typeof component);
                setCursor(0);
              }} className={dialogSelectClass}>
              <option value="major">Major (Mz, Vy, Dy)</option>
              <option value="minor">Minor (My, Vz, Dz)</option>
              <option value="axial">Axial (Tx, Fx, Dx)</option>
            </select>
          </div>

          <div className="rounded-md border border-border bg-surface px-3 pb-2.5 pt-1.5">
            <div className="mb-1.5 text-xs font-semibold">Display Location</div>
            <div className="flex min-h-7 flex-wrap items-center gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs">
                <input type='radio' name='dispLoc' checked={!scrollMode} onChange={() => onInteractionModeChanged(false)} className='accent-accent' /> Maximum Values
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs">
                <input type='radio' name='dispLoc' checked={scrollMode} onChange={() => onInteractionModeChanged(true)} className='accent-accent' /> Scroll for Values
              </label>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 rounded-md border border-border bg-surface p-3">
          <div className="grid grid-cols-[1fr_auto] items-center gap-3">
            <svg width='100%' viewBox='0 0 600 78' className="block overflow-visible"
              role="img" aria-label="Girder support schematic" tabIndex={scrollMode ? 0 : undefined}
              onClick={event => onCanvasClick(event, 55, 485)} onKeyDown={onKeyPress}>
              <path d="M55 33H540 M55 58V33l-4 8m4-8 4 8 M540 58V33l-4 8m4-8 4 8" fill="none" stroke="currentColor" strokeWidth="2" />
              <text x="55" y="74" textAnchor="middle" fontSize="13">{sr.ra == null ? 'N/A' : sr.ra + ' kN'}</text>
              <text x="540" y="74" textAnchor="middle" fontSize="13">{sr.rb == null ? 'N/A' : sr.rb + ' kN'}</text>
              <text x={55} y='20' fontSize='11' fontWeight='bold' fill='currentColor' textAnchor='middle'>A</text>
              <text x={540} y='20' fontSize='11' fontWeight='bold' fill='currentColor' textAnchor='middle'>B</text>
            </svg>

            <div className="flex items-center justify-end gap-2">
              <span className="whitespace-nowrap text-xs font-normal">x (m)</span>
              {scrollMode ? <PositionInput position={position} onCommit={onUserXEntered} /> : <span className="rounded border px-5 py-1 text-xs">Multiple</span>}
            </div>
          </div>

          {diagrams.map(({ key, title, color, peak, line, scaleX }) => {
            const { x, value } = updateRightPanelForMode(points, key, scrollMode, position, peak);
            return <div key={key} className="grid grid-cols-[minmax(0,1fr)_110px] items-center gap-4 text-center text-xs">
              <figure><svg viewBox="0 0 286 105" role="img" aria-label={title} className="w-full"
                tabIndex={scrollMode ? 0 : undefined} onClick={onCanvasClick} onKeyDown={onKeyPress}>
                <rect x="18" y="6" width="250" height="83" fill="none" stroke="#ccc" />
                <polygon points={'18,48 ' + line + ' 268,48'} fill={color} fillOpacity=".22" />
                <polyline points={line} fill="none" stroke={color} />
                <path d={'M' + scaleX(x) + ' 6v83'} stroke="currentColor" strokeDasharray="3 3" />
                <text x="18" y="102" fontSize="9">0 m</text><text x="268" y="102" fontSize="9" textAnchor="end">{span} m</text>
              </svg><figcaption>{title}</figcaption></figure>
              <output className="rounded border p-2"><span>{componentLabels[component][key]}</span><br/>{value.toFixed(2)}<br/>at x = {x.toFixed(2)} m</output>
            </div>;
          })}
        </div>
      </div>
    </div>
  );
}

const componentLabels = {
  major: { bmd: 'Mz (kNm)', sfd: 'Vy (kN)', deflection: 'Dy (mm)' },
  minor: { bmd: 'My (kNm)', sfd: 'Vz (kN)', deflection: 'Dz (mm)' },
  axial: { bmd: 'Mx (kNm)', sfd: 'Fx (kN)', deflection: 'Dx (mm)' },
};

const charts = [
    { key: 'bmd', title: 'Bending Moment Diagram (kNm)', color: 'light-dark(#c63838, #ff9696)' },
    { key: 'sfd', title: 'Shear Force Diagram (kN)', color: 'light-dark(#3659bf, #90afff)' },
    { key: 'deflection', title: 'Deflection (mm)', color: 'var(--text-sub)' },
  ] as const;

type Station = SteelDesignSummaryData['analysisPlotData']['major'][number];
type DiagramKey = typeof charts[number]['key'];

function updateAnalysisPlots(points: Station[], span: number) {
  if (!points.length) return [];
  const scaleX = (station: number) => 18 + 250 * station / (span || 1);
  return charts.map(chart => {
    const { key } = chart;
    const peak = points.reduce((a, b) => Math.abs(a[key]) >= Math.abs(b[key]) ? a : b);
    const direction = key === 'bmd' ? 1 : -1;
    const scaleY = direction * 36 / (Math.abs(peak[key]) || 1);
    const line = points.map(point => scaleX(point.x) + ',' + (48 + scaleY * point[key])).join(' ');
    return { ...chart, peak, line, scaleX };
  });
}

function updateRightPanelForMode(points: Station[], key: DiagramKey, scroll: boolean, x: number, peak: Station) {
  if (!scroll) return { x: peak.x, value: peak[key] };
  // Interpolate between adjacent stations to keep the three plots on one cursor.
  const upper = points.findIndex(point => point.x >= x);
  const right = upper < 0 ? points[points.length - 1] : points[upper];
  const left = points[Math.max(0, points.indexOf(right) - 1)];
  const value = left[key] + (right[key] - left[key]) * (x - left.x) / (right.x - left.x || 1);
  return { x, value };
}

function PositionInput({ position, onCommit }: { position: number; onCommit: (x: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <input aria-label="x (m)" className="w-24 rounded border text-center text-xs"
    inputMode="decimal" value={draft ?? position.toFixed(2)}
    onChange={event => setDraft(event.target.value)}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
    onBlur={() => {
      if (draft?.trim()) onCommit(Number(draft));
      setDraft(null);
    }}
  />;
}

// React updates the desktop value fields together from the selected analysis result.
function ValueFields({ results }: { results: SteelDesignSummaryData['analysisResults'] }) {
  const { supportReactions: sr, maxValues: mv } = results;
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-md border border-border bg-surface p-3">
        <div className="text-[13px] font-semibold">Results</div>
        <div className="relative rounded border border-border px-2 pb-1.5 pt-2">
          <span className="absolute -top-2 left-2 bg-surface px-1 text-[11px] font-semibold text-sub">Support Reactions</span>
          <div className="mt-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">RA (kN)</span>
              <input readOnly value={sr.ra?.toFixed(2) ?? 'N/A'} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">RB (kN)</span>
              <input readOnly value={sr.rb?.toFixed(2) ?? 'N/A'} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
          </div>
        </div>
        <div className="relative rounded border border-border px-2 pb-1.5 pt-2">
          <span className="absolute -top-2 left-2 bg-surface px-1 text-[11px] font-semibold text-sub">Maximum Values</span>
          <div className="mt-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Tx (kNm)</span>
              <input readOnly value={mv.tx.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">My (kNm)</span>
              <input readOnly value={mv.my.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Mz (kNm)</span>
              <input readOnly value={mv.mz.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Fx (kN)</span>
              <input readOnly value={mv.fx.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Vy (kN)</span>
              <input readOnly value={mv.vy.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Vz (kN)</span>
              <input readOnly value={mv.vz.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Dx (mm)</span>
              <input readOnly value={mv.dx.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Dy (mm)</span>
              <input readOnly value={mv.dy.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="whitespace-nowrap text-[11px] font-normal text-sub">Dz (mm)</span>
              <input readOnly value={mv.dz.toFixed(2)} className="h-6 w-[120px] max-w-[48%] rounded border border-input-border bg-grouped px-1.5 text-center text-xs text-main" />
            </div>
          </div>
        </div>
      </div>
  );
}
