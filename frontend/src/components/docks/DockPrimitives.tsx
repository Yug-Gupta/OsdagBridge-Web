/**
 * DockPrimitives.tsx
 *
 * Reusable structural primitives shared by the Input Dock and Output Dock.
 * These mirror the desktop QGroupBox / collapsible container widgets so both
 * docks share one implementation and appearance.
 */

import React from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import {
  dockGroupBoxClass,
  dockGroupHeadingClass,
  dockScrollAreaClass,
  dockSectionBoxClass,
  dockSectionHeadingClass,
} from './dockStyles';

interface DockScrollAreaProps {
  children: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

/** Always-visible desktop-style vertical scroll area shared by both docks. */
export const DockScrollArea: React.FC<DockScrollAreaProps> = ({
  children,
  onClick,
  ariaLabel,
  className = '',
}) => (
  <div
    role="region"
    aria-label={ariaLabel}
    onClick={onClick}
    className={`${dockScrollAreaClass} ${className}`}
  >
    {children}
  </div>
);

interface DockGroupProps {
  title?: string | null;
  titleClassName?: string;
  children: React.ReactNode;
  className?: string;
}

/** Bordered group box with a floating legend heading (desktop QGroupBox). */
export const DockGroup: React.FC<DockGroupProps> = ({
  title,
  titleClassName = dockGroupHeadingClass,
  children,
  className = '',
}) => (
  <div className={`${dockGroupBoxClass} ${className}`}>
    {title ? <span className={titleClassName}>{title}</span> : null}
    {children}
  </div>
);

interface DockSectionProps {
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
  bodyClassName?: string;
  className?: string;
  /** When false only the arrow button toggles (desktop Input Dock behaviour). */
  toggleOnHeaderClick?: boolean;
}

/** Collapsible bordered section (Superstructure / Substructure). */
export const DockSection: React.FC<DockSectionProps> = ({
  title,
  collapsed,
  onToggle,
  children,
  bodyClassName = 'flex flex-col gap-2',
  className = '',
  toggleOnHeaderClick = true,
}) => {
  const darkMode = useBridgeStore((s) => s.darkMode);

  return (
    <div className={`${dockSectionBoxClass} ${className}`}>
      <div
        className="flex cursor-pointer select-none items-center justify-between"
        onClick={toggleOnHeaderClick ? onToggle : undefined}
      >
        <span className={dockSectionHeadingClass}>{title}</span>
        <button
          type="button"
          className="flex cursor-pointer items-center justify-center border-0 bg-transparent p-0.5"
          aria-expanded={!collapsed}
          title={collapsed ? `Expand ${title}` : `Collapse ${title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
        >
          <img
            src={
              collapsed
                ? darkMode
                  ? '/vectors/arrow_down_dark.svg'
                  : '/vectors/arrow_down_light.svg'
                : darkMode
                  ? '/vectors/arrow_up_dark.svg'
                  : '/vectors/arrow_up_light.svg'
            }
            alt={collapsed ? 'Expand' : 'Collapse'}
            width={20}
            height={20}
            className="object-contain"
          />
        </button>
      </div>

      {!collapsed && children ? (
        <div className={`mt-2.5 min-w-0 ${bodyClassName}`}>{children}</div>
      ) : null}
    </div>
  );
};
