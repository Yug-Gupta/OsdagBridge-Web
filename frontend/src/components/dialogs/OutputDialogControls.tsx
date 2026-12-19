/**
 * OutputDialogControls.tsx
 *
 * Share field, tab, table and status presentation across the design summaries.
 * Desktop reference: ui/dialogs/tabs/common.py (apply_field_style) and ui/dialogs/tabs/steel_design_check.py (StatusBadge).
 */

import React, { useId, useRef } from 'react';
import type { DesignStatus, StatusBadgeTone } from '../../types/outputDialogs';

export const cx = (
  ...values: Array<string | false | null | undefined>
): string => values.filter(Boolean).join(' ');

const dialogCardClass =
  'rounded-md border border-border bg-surface';

const dialogCardHeaderClass =
  'flex items-start justify-between gap-3 px-[18px] pt-4 pb-0';

const dialogCardTitleClass =
  'text-[13px] font-semibold leading-tight text-main';

const dialogCardBodyClass = 'px-[18px] pb-4 pt-2.5';

const dialogFieldLabelClass =
  'min-w-0 text-[11px] font-normal leading-tight text-sub';

const dialogReadOnlyInputClass =
  'h-7 w-[195px] max-w-[50%] min-w-0 rounded-[4px] border border-input-border bg-grouped px-2 py-0.5 text-[11px] text-main outline-none';

const dialogTabListClass =
  'flex gap-0.5 border-b border-border';

const dialogTabBaseClass =
  'relative cursor-pointer rounded-t-sm border font-normal transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

const dialogTabActiveClass =
  '-mb-px z-[1] border-accent border-b-transparent bg-accent text-white';

const dialogTabInactiveClass =
  '-mb-px border-border bg-surface text-sub hover:bg-grouped';

const dialogTableWrapperClass =
  'osdag-scrollbar overflow-auto rounded-[4px] border border-border';

const dialogTableClass =
  'w-full bg-surface text-[11.5px]';

const dialogTableHeadClass =
  'border border-border font-semibold text-main';

const dialogTableCellClass =
  'border border-border text-main';

// Match the desktop combo box using the application's theme-specific SVG arrow.
export const dialogSelectClass =
  'h-8 w-full min-w-0 appearance-none rounded border border-[#888] bg-input bg-size-[16px_16px] bg-position-[right_6px_center] bg-no-repeat pl-2 pr-7 text-xs text-main focus-visible:outline-accent disabled:opacity-60';

interface SectionCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  headerClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  actions,
  children,
  className,
  headerClassName,
  titleClassName,
  bodyClassName,
}) => {
  const hasHeader = Boolean(title || subtitle || actions);

  return (
    <section
      className={cx(dialogCardClass, className)}
      aria-label={typeof title === 'string' ? title : undefined}
    >
      {hasHeader ? (
        <div className={cx(dialogCardHeaderClass, headerClassName)}>
          <div className="min-w-0">
            {title ? (
              <h3 className={cx(dialogCardTitleClass, titleClassName)}>
                {title}
              </h3>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-[11px] leading-snug text-muted">
                {subtitle}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}

      {children ? (
        <div className={cx(dialogCardBodyClass, bodyClassName)}>{children}</div>
      ) : null}
    </section>
  );
};

interface ReadOnlyFieldProps {
  label: React.ReactNode;
  value: string | number | null | undefined;
  unit?: string;
  emptyText?: string;
  layout?: 'horizontal' | 'vertical';
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  id?: string;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
}

export const ReadOnlyField: React.FC<ReadOnlyFieldProps> = ({
  label,
  value,
  unit,
  emptyText = '—',
  layout = 'horizontal',
  width = 195,
  align = 'left',
  id,
  className,
  labelClassName,
  inputClassName,
}) => {
  const generatedId = useId();
  const fieldId = id ?? `readonly-field-${generatedId}`;
  const isEmpty = value === null || value === undefined || value === '';
  const displayValue = isEmpty
    ? emptyText
    : `${value}${unit ? ` ${unit}` : ''}`;

  return (
    <div
      className={cx(
        layout === 'horizontal'
          ? 'flex items-center justify-between gap-3 py-1.5'
          : 'flex flex-col gap-1',
        className,
      )}
    >
      <label
        htmlFor={fieldId}
        className={cx(dialogFieldLabelClass, labelClassName)}
      >
        {label}
      </label>
      <input
        id={fieldId}
        type="text"
        readOnly
        value={displayValue}
        aria-label={typeof label === 'string' ? label : undefined}
        className={cx(
          dialogReadOnlyInputClass,
          isEmpty && 'text-muted',
          inputClassName,
        )}
        style={{
          width: layout === 'vertical' ? '100%' : width,
          textAlign: align,
        }}
      />
    </div>
  );
};

export interface DataTableColumn<Row> {
  id: string;
  header: React.ReactNode;
  render?: (row: Row, rowIndex: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
  wrap?: boolean;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<Row> {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey?: (row: Row, rowIndex: number) => React.Key;
  emptyMessage?: React.ReactNode;
  ariaLabel?: string;
  caption?: React.ReactNode;
  maxHeight?: number | string;
  stickyHeader?: boolean;
  density?: 'compact' | 'normal';
  variant?: 'light' | 'accent';
  onRowClick?: (row: Row, rowIndex: number) => void;
  getRowClassName?: (row: Row, rowIndex: number) => string | undefined;
  className?: string;
  wrapperClassName?: string;
}

const alignClasses = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  emptyMessage = 'No data available.',
  ariaLabel,
  caption,
  maxHeight,
  stickyHeader = false,
  density = 'normal',
  variant = 'light',
  onRowClick,
  getRowClassName,
  className,
  wrapperClassName,
}: DataTableProps<Row>) {
  const cellPadding = density === 'compact' ? 'px-2 py-1.5' : 'px-2.5 py-2';
  const headerVariant =
    variant === 'accent'
      ? 'border-[#6b8809] bg-[#78980a] text-white'
      : 'bg-grouped';

  return (
    <div
      className={cx(dialogTableWrapperClass, wrapperClassName)}
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <table
        className={cx(
          dialogTableClass,
          stickyHeader
            ? 'border-separate border-spacing-0 [&_th]:border-t-0 [&_td]:border-t-0 [&_th]:border-l-0 [&_td]:border-l-0'
            : 'border-collapse',
          className,
        )}
        aria-label={ariaLabel}
      >
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className={stickyHeader ? cx('sticky top-0 z-[2]', headerVariant) : undefined}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={cx(
                  dialogTableHeadClass,
                  cellPadding,
                  alignClasses[column.align ?? 'left'],
                  column.wrap ? 'whitespace-normal' : 'whitespace-nowrap',
                  headerVariant,
                  column.headerClassName,
                )}
                style={
                  column.width === undefined
                    ? undefined
                    : { width: column.width }
                }
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className={cx(
                  dialogTableCellClass,
                  cellPadding,
                  'py-6 text-center text-muted',
                )}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={getRowKey?.(row, rowIndex) ?? rowIndex}
                className={cx(
                  rowIndex % 2 === 1 ? 'bg-grouped' : 'bg-surface',
                  onRowClick && 'cursor-pointer hover:bg-grouped',
                  getRowClassName?.(row, rowIndex),
                )}
                onClick={
                  onRowClick ? () => onRowClick(row, rowIndex) : undefined
                }
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cx(
                      dialogTableCellClass,
                      cellPadding,
                      alignClasses[column.align ?? 'left'],
                      column.wrap ? 'whitespace-normal' : 'whitespace-nowrap',
                      column.className,
                    )}
                  >
                    {column.render?.(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

interface DialogTab<T extends string = string> {
  id: T;
  label: React.ReactNode;
  disabled?: boolean;
}

interface DialogTabsProps<T extends string> {
  tabs: readonly DialogTab<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
  ariaLabel: string;
  idBase?: string;
  getPanelId?: (tab: T) => string;
  size?: 'sm' | 'md';
  className?: string;
}

export function DialogTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  idBase,
  getPanelId,
  size = 'md',
  className,
}: DialogTabsProps<T>) {
  const generatedId = useId();
  const baseId = idBase ?? `dialog-tabs-${generatedId}`;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Arrow navigation activates the focused tab and wraps past disabled tabs in either direction.
  const moveFocus = (currentIndex: number, step: 1 | -1) => {
    if (!tabs.length) return;
    let nextIndex = currentIndex;
    for (let count = 0; count < tabs.length; count += 1) {
      nextIndex = (nextIndex + step + tabs.length) % tabs.length;
      if (!tabs[nextIndex]?.disabled) {
        onChange(tabs[nextIndex].id);
        tabRefs.current[nextIndex]?.focus();
        return;
      }
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocus(-1, 1);
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocus(0, -1);
    }
  };

  const sizeClass =
    size === 'sm' ? 'px-6 py-[7px] text-[11.5px]' : 'px-[26px] py-2 text-xs';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      className={cx(dialogTabListClass, className)}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${baseId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={getPanelId?.(tab.id)}
            tabIndex={active ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cx(
              dialogTabBaseClass,
              sizeClass,
              active ? dialogTabActiveClass : dialogTabInactiveClass,
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

interface DialogEmptyStateProps {
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  variant?: 'inline' | 'panel';
}

export const DialogEmptyState: React.FC<DialogEmptyStateProps> = ({
  title,
  children,
  className,
  variant = 'panel',
}) => (
  <div
    role="status"
    className={cx(
      'flex flex-col items-center justify-center gap-1 text-center text-[11.5px] leading-relaxed text-muted',
      variant === 'panel' &&
        'rounded-md border border-dashed border-border bg-grouped px-5 py-7',
      variant === 'inline' && 'flex-1 px-6 py-6',
      className,
    )}
  >
    {title ? (
      <div className="font-semibold text-main">{title}</div>
    ) : null}
    {children}
  </div>
);

type StatusBadgeStatus = StatusBadgeTone | DesignStatus;

interface StatusBadgeProps {
  status: StatusBadgeStatus;
  label?: React.ReactNode;
  className?: string;
}

const toneClasses: Record<StatusBadgeTone, string> = {
  pass: 'border-green-600/40 bg-green-600/10 text-status-pass',
  fail: 'border-danger/40 bg-danger-bg text-danger',
  warning: 'border-amber-500/40 bg-amber-500/10 text-status-warning',
  neutral: 'border-border bg-grouped text-sub',
  info: 'border-blue-500/40 bg-blue-500/10 text-status-info',
};

const defaultLabels: Record<StatusBadgeTone, string> = {
  pass: 'PASS',
  fail: 'FAIL',
  warning: 'WARNING',
  neutral: 'N/A',
  info: 'INFO',
};

const normalizeStatus = (status: StatusBadgeStatus): StatusBadgeTone => {
  if (status === 'PASS') return 'pass';
  if (status === 'FAIL') return 'fail';
  return status;
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  className,
}) => {
  const tone = normalizeStatus(status);

  return (
    <span
      className={cx(
        'inline-flex items-center justify-center rounded-[3px] border px-1.5 py-0.5 text-[10.5px] font-bold leading-none',
        toneClasses[tone],
        className,
      )}
    >
      {label ?? defaultLabels[tone]}
    </span>
  );
};
