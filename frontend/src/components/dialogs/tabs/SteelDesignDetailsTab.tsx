import type { SteelDesignSummaryData } from '../../../services/outputDialogs';
import { ReadOnlyField, SectionCard } from '../OutputDialogControls';

export function SteelDesignDetailsTab({ data: d }: { data: SteelDesignSummaryData }) {
  if (!d.dimensionalDetails.sectionDesignation) {
    return <span>{'No steel design results are available for the selected member and load combination.'}</span>;
  }

  const dd = d.dimensionalDetails;
  const pp = d.sectionProperties;
  const ss = d.shearConnectorDetails;
  const st = d.stiffeners;
  const { gradeOfMaterial, type, sectionDesignation, sectionClass, totalDepth, webThickness,
    topFlangeWidth, topFlangeThickness, bottomFlangeWidth, bottomFlangeThickness,
    torsionalRestraint, warpingRestraint } = dd;

  return (
    <div className='space-y-3'>
      <div className='grid gap-3 md:grid-cols-2'>
        <div className="flex flex-col gap-3">
          <SectionCard title='Dimensional Details'>
            <ReadOnlyField label='Grade of Material:' value={gradeOfMaterial} />
            <ReadOnlyField label='Type:' value={type} />
            <ReadOnlyField label='Section Designation:' value={sectionDesignation} />
            <ReadOnlyField label='Section Class:' value={sectionClass} />
            <ReadOnlyField label='Total Depth (mm)' value={totalDepth} />
            <ReadOnlyField label='Web Thickness (mm)' value={webThickness} />
            <ReadOnlyField label='Top Flange Width (mm)' value={topFlangeWidth} />
            <ReadOnlyField label='Top Flange Thickness (mm)' value={topFlangeThickness} />
            <ReadOnlyField label='Bottom Flange Width (mm)' value={bottomFlangeWidth} />
            <ReadOnlyField label='Bottom Flange Thickness (mm)' value={bottomFlangeThickness} />
            <ReadOnlyField label='Torsional Restraint:' value={torsionalRestraint} />
            <ReadOnlyField label='Warping Restraint:' value={warpingRestraint} />
          </SectionCard>

          <SectionCard title='Shear Connector Details'>
            <ReadOnlyField label='Material Yield Strength (MPa)' value={String(ss.materialYieldStrength)} />
            <ReadOnlyField label='Material Ultimate Strength (MPa)' value={String(ss.materialUltimateStrength)} />
            <ReadOnlyField label='Diameter (mm)' value={String(ss.diameter)} />
            <ReadOnlyField label='Height (mm)' value={String(ss.height)} />
            <ReadOnlyField label='Transverse Spacing (mm)' value={String(ss.transverseSpacing)} />
            <ReadOnlyField label='No. of Studs per Section' value={String(ss.studsPerSection)} />
            <ReadOnlyField label='Longitudinal Spacing (mm)' value={String(ss.longitudinalSpacing)} />
          </SectionCard>
        </div>

        <div className="flex flex-col gap-3">
          <SectionCard bodyClassName='text-center'>
            <svg width='100%' viewBox='0 0 340 215' role='img' aria-label='Girder cross section' className='mx-auto h-[260px] max-w-full'>
              <text x='170' y='18' fontSize='11' fill='#8ca624' textAnchor='middle' fontWeight='600'>
                t<tspan dy='4' fontSize='8'>fw</tspan><tspan dy='-4'> = {topFlangeWidth} mm</tspan>
              </text>
              <line x1='130' y1='26' x2='210' y2='26' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='130' y1='22' x2='130' y2='30' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='210' y1='22' x2='210' y2='30' stroke='#8ca624' strokeWidth='1.5' />
              <text x='118' y='38' fontSize='10' fill='#8ca624' textAnchor='end'>
                t<tspan dy='3' fontSize='7'>ft</tspan><tspan dy='-3'> = {topFlangeThickness} mm</tspan>
              </text>
              <line x1='120' y1='34' x2='130' y2='34' stroke='#8ca624' strokeWidth='1' />
              <line x1='130' y1='30' x2='130' y2='38' stroke='#8ca624' strokeWidth='1' />
              <rect x='130' y='30' width='80' height='8' fill='currentColor' />
              <rect x='167' y='38' width='6' height='124' fill='currentColor' />
              <rect x='123' y='162' width='94' height='9' fill='currentColor' />
              <text x='156' y='102' fontSize='10' fill='#8ca624' textAnchor='end'>
                w<tspan dy='3' fontSize='7'>t</tspan><tspan dy='-3'> = {webThickness} mm</tspan>
              </text>
              <line x1='158' y1='98' x2='167' y2='98' stroke='#8ca624' strokeWidth='1' />
              <line x1='230' y1='30' x2='230' y2='171' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='225' y1='30' x2='235' y2='30' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='225' y1='171' x2='235' y2='171' stroke='#8ca624' strokeWidth='1.5' />
              <text x='238' y='104' fontSize='10' fill='#8ca624'>d = {totalDepth} mm</text>
              <text x='112' y='170' fontSize='10' fill='#8ca624' textAnchor='end'>
                b<tspan dy='3' fontSize='7'>ft</tspan><tspan dy='-3'> = {bottomFlangeThickness} mm</tspan>
              </text>
              <line x1='114' y1='166' x2='123' y2='166' stroke='#8ca624' strokeWidth='1' />
              <line x1='123' y1='183' x2='217' y2='183' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='123' y1='179' x2='123' y2='187' stroke='#8ca624' strokeWidth='1.5' />
              <line x1='217' y1='179' x2='217' y2='187' stroke='#8ca624' strokeWidth='1.5' />
              <text x='170' y='198' fontSize='11' fill='#8ca624' textAnchor='middle' fontWeight='600'>
                b<tspan dy='4' fontSize='8'>fw</tspan><tspan dy='-4'> = {bottomFlangeWidth} mm</tspan>
              </text>
            </svg>
            <div className='mt-2 text-center text-[13px] font-semibold'>Girder preview</div>
          </SectionCard>

          <SectionCard title='Section Properties'>
            <ReadOnlyField label='Mass, M (Kg/m)' value={String(pp.mass)} />
            <ReadOnlyField label='Sectional Area, a (m²)' value={String(pp.sectionalArea)} />
            <ReadOnlyField label='2nd Moment of Area, Iz (m⁴)' value={String(pp.iz)} />
            <ReadOnlyField label='2nd Moment of Area, Iy (m⁴)' value={pp.iy} />
            <ReadOnlyField label='Elastic Modulus, Zz (m³)' value={String(pp.zz)} />
            <ReadOnlyField label='Elastic Modulus, Zy (m³)' value={String(pp.zy)} />
            <ReadOnlyField label='Plastic Modulus, Zpz (m³)' value={String(pp.zpz)} />
            <ReadOnlyField label='Plastic Modulus, Zpy (m³)' value={String(pp.zpy)} />
            <ReadOnlyField label='Torsion Constant, It (m⁴)' value={String(pp.it)} />
            <ReadOnlyField label='Warping Constant, Iw (m⁶)' value={String(pp.iw)} />
          </SectionCard>
        </div>
      </div>

      <SectionCard title='Stiffener Details'>
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr className="bg-grouped">
              <th key='Type' className="border border-border px-2 py-1.5 text-center font-semibold">Type</th>
              <th key='Grade' className="border border-border px-2 py-1.5 text-center font-semibold">Grade of Material</th>
              <th key='Thickness' className="border border-border px-2 py-1.5 text-center font-semibold">Thickness (mm)</th>
              <th key='Width' className="border border-border px-2 py-1.5 text-center font-semibold">Width (mm)</th>
              <th key='Spacing' className="border border-border px-2 py-1.5 text-center font-semibold">Spacing (mm)</th>
            </tr>
          </thead>
          <tbody>
            {st.map((row, i) => (
              <tr key={i}>
                {[row.type, row.grade, String(row.thickness), String(row.width), String(row.spacing)].map((cell, j) => (
                  <td key={j} className="border border-border px-2 py-1 text-center">{String(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 rounded border border-border bg-grouped px-4 py-3">
          <div className="mb-2 text-center text-xs font-semibold text-sub">
            {d.stiffenerPreview.memberLabel}
          </div>
          <svg width='100%' viewBox='0 0 900 100' className="block overflow-visible">
            <rect x='30' y='70' width='840' height='10' fill='currentColor' />
            <rect x='30' y='20' width='840' height='50' fill='none' stroke='currentColor' strokeWidth='2' />
            <rect x='30' y='10' width='840' height='10' fill='currentColor' />
            {Array.from({ length: d.stiffenerPreview.shearStudCount }).map((_, i) => {
              const totalStuds = d.stiffenerPreview.shearStudCount;
              const startX = 50;
              const endX = 850;
              const x = startX + (i / Math.max(1, totalStuds - 1)) * (endX - startX);
              return (
                <g key={`stud-${i}`}>
                  <line x1={x} y1='10' x2={x} y2='2' stroke='currentColor' strokeWidth='1.5' />
                  <line x1={x - 4} y1='2' x2={x + 4} y2='2' stroke='currentColor' strokeWidth='2' />
                </g>
              );
            })}
            {[35, 42, 858, 865].map((x, i) => (
              <line key={`bearing-${i}`} x1={x} y1='10' x2={x} y2='80' stroke='#8ca624' strokeWidth='2.5' />
            ))}
            {Array.from({ length: d.stiffenerPreview.intermediateStiffenerCount }).map((_, i) => {
              const count = d.stiffenerPreview.intermediateStiffenerCount;
              const startX = 55;
              const endX = 845;
              const x = startX + ((i + 1) / (count + 1)) * (endX - startX);
              return (
                <line key={`inter-${i}`} x1={x} y1='10' x2={x} y2='80' stroke='#8ca624' strokeWidth='1.5' />
              );
            })}
          </svg>
          <div className="mt-2 text-center text-xs font-semibold">Stiffener preview</div>
        </div>
      </SectionCard>
    </div>
  );
}
