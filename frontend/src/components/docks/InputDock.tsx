/**
 * InputDock.tsx
 * Input dock component styled with Tailwind CSS utility classes.
 */

import React, { useEffect, useState, useRef } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { SchemaField } from '../forms/SchemaField';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { UIFieldSchema } from '../../types/schema';
import { DockGroup, DockScrollArea, DockSection } from './DockPrimitives';

/** Group titles that live inside the desktop Superstructure container. */
const SUPERSTRUCTURE_GROUPS = new Set([
  'geometric details',
  'additional geometry',
  'design type',
  'material inputs',
]);

function isSuperstructureGroup(containerKey: string, groupTitle: string): boolean {
  return (
    containerKey === 'superstructure' ||
    (containerKey === 'main' && SUPERSTRUCTURE_GROUPS.has(groupTitle.trim().toLowerCase()))
  );
}

export const InputDock: React.FC = () => {
  const {
    schema,
    fetchSchema,
    schemaLoading,
    schemaError,
    constantsLoading,
    constantsError,
    isLocked,
    toggleLock,
    isDockCollapsed,
    toggleDock,
    collapsedContainers,
    toggleContainer,
    saveInputs,
    runDesign,
  } = useBridgeStore();

  const [showLockTooltip, setShowLockTooltip] = useState(false);
  const tooltipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchSchema();
  }, [fetchSchema]);

  const handleScrollAreaClick = () => {
    if (isLocked) {
      setShowLockTooltip(true);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = window.setTimeout(() => {
        setShowLockTooltip(false);
      }, 3000);
    }
  };

  const containers = schema.reduce<Record<string, Record<string, UIFieldSchema[]>>>((acc, item) => {
    const c = item.container || 'main';
    const g = item.group || 'General Details';
    if (!acc[c]) acc[c] = {};
    if (!acc[c][g]) acc[c][g] = [];
    acc[c][g].push(item);
    return acc;
  }, {});

  // Split schema groups into the two desktop columns of the Input Dock:
  // main groups (Type of Structure, Project Location) and groups nested in the
  // Superstructure container (Geometric Details, Additional Geometry,
  // Design Type, Material Inputs). Falls back to group-name classification
  // when the backend omits container metadata.
  const mainGroups: Array<[string, UIFieldSchema[]]> = [];
  const superstructureGroups: Array<[string, UIFieldSchema[]]> = [];
  const otherContainers: Array<[string, Record<string, UIFieldSchema[]>]> = [];

  Object.entries(containers).forEach(([containerKey, containerGroups]) => {
    if (containerKey === 'main' || containerKey === 'superstructure') {
      Object.entries(containerGroups).forEach(([groupTitle, fields]) => {
        if (isSuperstructureGroup(containerKey, groupTitle)) {
          superstructureGroups.push([groupTitle, fields]);
        } else {
          mainGroups.push([groupTitle, fields]);
        }
      });
      return;
    }
    otherContainers.push([containerKey, containerGroups]);
  });

  const renderGroup = (groupTitle: string, fields: UIFieldSchema[]) => {
    const showTitle = fields[0]?.show_group_title !== false;
    return (
      <DockGroup key={groupTitle} title={showTitle ? groupTitle : null}>
        <div className="flex flex-col gap-2 min-w-0">
          {fields.map((f) => (
            <SchemaField key={f.key} field={f} />
          ))}
        </div>
      </DockGroup>
    );
  };

  const renderContainer = (containerKey: string, containerGroups: Record<string, UIFieldSchema[]>) => {
    const isCollapsed = Boolean(collapsedContainers[containerKey]);
    const containerTitle =
      containerKey.charAt(0).toUpperCase() + containerKey.slice(1).replace(/_/g, ' ');

    return (
      <DockSection
        key={containerKey}
        title={containerTitle}
        collapsed={isCollapsed}
        onToggle={() => toggleContainer(containerKey)}
        toggleOnHeaderClick={false}
      >
        {Object.entries(containerGroups).map(([groupTitle, fields]) =>
          renderGroup(groupTitle, fields)
        )}
      </DockSection>
    );
  };

  const isLoading = constantsLoading || schemaLoading;
  const errorMessage = constantsError || schemaError;

  return (
    <div className="osdag-input-dock flex w-full md:w-auto h-auto md:h-full max-h-[42vh] md:max-h-none relative z-10 shrink-0">
      {isDockCollapsed ? (
        <div className="flex items-stretch h-full shrink-0 select-none bg-transparent w-10 flex-row">
          <img
            src="/vectors/inputs_label_light.svg"
            alt="Inputs"
            className="w-8 h-full block select-none"
          />
          <div
            className="w-1.5 min-w-[6px] bg-accent h-full flex items-center justify-center relative cursor-pointer select-none shrink-0"
            onClick={toggleDock}
            title="Show input panel"
          >
            <button
              type="button"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-1.5 h-[60px] bg-[#6c8408] hover:bg-[#5e7407] text-white text-[10px] font-bold border-0 cursor-pointer p-0 flex items-center justify-center transition-colors rounded-r-[3px]"
              onClick={(e) => {
                e.stopPropagation();
                toggleDock();
              }}
              title="Show input panel"
              aria-label="Expand input dock"
            >
              ❯
            </button>
          </div>
        </div>
      ) : (
        <>
          <aside
            aria-label="Bridge Input Parameters"
            className="w-full md:w-[340px] md:min-w-[340px] max-h-[42vh] md:max-h-none bg-surface border-r border-border h-full flex flex-col overflow-hidden"
          >
            <div className="p-[10px_15px] flex flex-col h-full w-full min-w-0 md:min-w-[310px] box-border">
              {/* ── 1. Top Bar ──────────────────────────────── */}
              <div className="flex items-center gap-2 mb-[15px] flex-nowrap min-w-0">
                <button
                  type="button"
                  aria-current="page"
                  className="flex-[1_1_0] min-w-0 bg-accent text-white font-bold text-[13px] border-0 rounded p-[7px_8px] text-center whitespace-nowrap overflow-hidden text-ellipsis select-none cursor-default"
                >
                  Basic Inputs
                </button>

                <button
                  type="button"
                  disabled
                  title="Additional inputs will be enabled after basic inputs validation"
                  aria-label="Additional inputs (available after basic inputs validation)"
                  className="flex-[1_1_0] min-w-0 bg-grouped text-muted font-bold text-xs border border-border rounded-[5px] p-[6px_8px] text-center whitespace-nowrap overflow-hidden text-ellipsis cursor-not-allowed select-none opacity-60"
                >
                  Additional Inputs
                </button>

                <button
                  type="button"
                  onClick={toggleLock}
                  title={isLocked ? 'Locked (Click to Unlock)' : 'Unlocked (Click to Lock)'}
                  aria-pressed={isLocked}
                  aria-label={isLocked ? 'Unlock inputs' : 'Lock inputs'}
                  className={`shrink-0 w-[34px] h-[34px] p-1.5 rounded-[4px] flex items-center justify-center cursor-pointer transition-colors border ${
                    isLocked ? 'bg-[#FFA500] border-[#fa7a02]' : 'bg-grouped border-border hover:border-accent'
                  }`}
                >
                  <img
                    src={isLocked ? '/vectors/lock_close.svg' : '/vectors/lock_open.svg'}
                    alt=""
                    width={16}
                    height={16}
                  />
                </button>
              </div>

              {/* ── 2. Scroll Area ────────────────────────── */}
              <DockScrollArea
                ariaLabel="Bridge input parameters form"
                onClick={handleScrollAreaClick}
                className={isLocked ? 'opacity-75' : ''}
              >
                {/* Floating Lock Tooltip */}
                {showLockTooltip && (
                  <div className="absolute top-3 right-3 bg-surface border border-accent p-[4px_8px] text-xs font-semibold text-main shadow-md z-20">
                    🔒 Unlock to Edit
                  </div>
                )}

                {/* Loading State */}
                {isLoading && (
                  <div className="my-4 p-5 rounded bg-grouped border border-border text-xs text-main flex flex-col items-center text-center gap-2" role="status">
                    <RefreshCw size={18} className="animate-spin" aria-hidden="true" />
                    <span className="text-xs text-sub">
                      {constantsLoading ? 'Loading constants…' : 'Loading schema definitions…'}
                    </span>
                  </div>
                )}

                {/* Backend Unavailable */}
                {!isLoading && errorMessage && (
                  <div role="alert" className="my-4 p-3 rounded bg-danger-bg border border-danger text-xs text-danger flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <AlertCircle size={16} aria-hidden="true" />
                      <span>Backend Unavailable</span>
                    </div>
                    <p className="m-0 text-[11px] leading-snug text-main">
                      {constantsError
                        ? 'Could not load backend constants. The input form requires the backend server to be running.'
                        : 'Could not load the bridge input schema. The input dock remains unloaded until the backend service is reachable.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => void fetchSchema()}
                      className="self-start mt-1 bg-input hover:bg-accent hover:text-white text-main font-bold text-[11px] border border-input-border hover:border-accent rounded p-[4px_10px] transition-colors cursor-pointer"
                    >
                      Retry Connection
                    </button>
                  </div>
                )}

                {/* Empty State */}
                {!isLoading && !errorMessage && schema.length === 0 && (
                  <div className="my-4 p-3 rounded bg-grouped border border-border text-xs text-main" role="status">
                    <p className="m-0 text-[11px] text-sub">
                      No bridge input schema is currently loaded.
                    </p>
                  </div>
                )}

                {/* Main groups + Superstructure container */}
                <div className="flex flex-col gap-3 pb-2 min-w-0">
                  {mainGroups.map(([groupTitle, fields]) => renderGroup(groupTitle, fields))}

                  {superstructureGroups.length > 0 && (
                    <DockSection
                      title="Superstructure"
                      collapsed={Boolean(collapsedContainers['superstructure'])}
                      onToggle={() => toggleContainer('superstructure')}
                      toggleOnHeaderClick={false}
                    >
                      {superstructureGroups.map(([groupTitle, fields]) =>
                        renderGroup(groupTitle, fields)
                      )}
                    </DockSection>
                  )}

                  {otherContainers.map(([containerKey, containerGroups]) =>
                    renderContainer(containerKey, containerGroups)
                  )}
                </div>
              </DockScrollArea>

              {/* ── 3. Bottom Action Buttons ──────────────── */}
              <div className="flex gap-2.5 mt-[15px] shrink-0">
                <button
                  type="button"
                  disabled={isLocked || schema.length === 0}
                  onClick={saveInputs}
                  className="flex-1 h-[34px] min-h-[34px] bg-accent hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted text-white font-semibold text-[11px] rounded px-3 py-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:cursor-not-allowed"
                  title={schema.length === 0 ? 'Inputs not loaded' : 'Save Inputs'}
                >
                  <img src="/vectors/save.svg" alt="" width={18} height={18} />
                  <span>Save Input</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked || schema.length === 0}
                  onClick={runDesign}
                  className="flex-1 h-[34px] min-h-[34px] bg-accent hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted text-white font-semibold text-[11px] rounded px-3 py-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:cursor-not-allowed"
                  title={schema.length === 0 ? 'Inputs not loaded' : 'Run Bridge Design'}
                >
                  <img src="/vectors/design.svg" alt="" width={18} height={18} />
                  <span>Design</span>
                </button>
              </div>
            </div>
          </aside>

          {/* ── 4. Toggle Strip ───────────────────────── */}
          <div
            className="w-1.5 min-w-[6px] bg-accent h-full flex items-center justify-center relative cursor-pointer select-none shrink-0"
            onClick={toggleDock}
            title="Hide input panel"
          >
            <button
              type="button"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-1.5 h-[60px] bg-[#6c8408] hover:bg-[#5e7407] text-white text-[10px] font-bold border-0 cursor-pointer p-0 flex items-center justify-center transition-colors rounded-l-[3px]"
              onClick={(e) => {
                e.stopPropagation();
                toggleDock();
              }}
              title="Hide input panel"
              aria-label="Collapse input dock"
            >
              ❮
            </button>
          </div>
        </>
      )}
    </div>
  );
};
