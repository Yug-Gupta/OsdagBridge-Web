import type { SteelDesignSummaryData } from '../../../services/outputDialogs';
import { PercentBarWidget } from '../../widgets/PercentBarWidget';
import { SectionCard, StatusBadge } from '../OutputDialogControls';

export function runDesignChecks(checks: SteelDesignSummaryData['designChecks']) {
  const passed = checks.filter((c) => c.status === 'PASS').length;
  const failed = checks.length - passed;
  const overall = checks.length > 0 && failed === 0 ? 'PASS' : 'FAIL';
  return { checks, passed, failed, overall } as const;
}

export function SteelDesignCheckTab({ summary }: { summary: ReturnType<typeof runDesignChecks> }) {
  const { checks, passed, failed, overall } = summary;
  return (<>
    <div className={`flex items-center justify-between rounded border px-3 py-2 ${overall === 'PASS' ? 'border-green-600/50 bg-green-600/10' : 'border-danger bg-danger-bg'}`}>
      <div className="text-xs font-semibold">
        Checks: {checks.length}&nbsp;&nbsp;&nbsp; Passed: {passed}&nbsp;&nbsp;&nbsp; Failed: {failed}
      </div>
      <StatusBadge status={overall} />
    </div>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {checks.map(check => <SectionCard key={check.id} title={check.name}>
        <p className="grid min-h-32 place-items-center text-center font-serif text-base">{check.formula}</p>
        <p className="mb-1 text-xs">Demand: {check.demand} {check.unit}　 Capacity: {check.capacity} {check.unit}</p>
        <PercentBarWidget label={'Utilization Ratio = ' + (check.dcr / 100).toFixed(2)} value={check.dcr}/>
        <div className="text-right"><StatusBadge status={check.status}/></div>
      </SectionCard>)}
    </div></>
  );
}
