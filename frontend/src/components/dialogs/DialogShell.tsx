/**
 * DialogShell.tsx
 *
 * Keep the title, selectors and footer outside the scrollable result area.
 * Desktop reference: ui/utils/custom_titlebar.py (CustomTitleBar) and ui/utils/styled_scroll_area.py (StyledScrollArea).
 */

import React, { useEffect, useId } from 'react';
import { OSDAG_BRAND_GREEN } from '../../types/outputDialogs';
import { DraggableDialogTitleBar } from './DialogFrame';
import { cx } from './OutputDialogControls';

const dialogOverlayClass =
  'fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.45)] p-3';

const dialogShellClass =
  'relative flex flex-col overflow-hidden text-main [&_.osdag-scrollbar::-webkit-scrollbar]:size-2 [&_.osdag-scrollbar::-webkit-scrollbar-track]:bg-grouped [&_.osdag-scrollbar::-webkit-scrollbar-thumb]:bg-neutral-400 [&_.osdag-scrollbar::-webkit-scrollbar-button]:hidden border border-accent bg-surface shadow-[0_8px_30px_rgba(0,0,0,0.3)]';

const dialogHeaderClass =
  'shrink-0 bg-surface px-1.5 pt-1.5';

const dialogScrollableContentClass =
  'osdag-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-surface px-[14px] py-3';

const dialogFixedContentClass =
  'min-h-0 flex-1 overflow-hidden bg-surface px-[14px] py-3';

const dialogFooterClass =
  'flex min-h-[52px] shrink-0 items-center justify-end gap-2 border-t border-border-subtle bg-grouped px-[18px] py-2.5';

interface DialogShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  titleId?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  zIndex?: number;
  scrollable?: boolean;
  resizable?: boolean;
  rounded?: boolean;
  closeOnEscape?: boolean;
  closeOnOverlayClick?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
}

/** Shared modal frame for the Output Dock, with optional fixed header and footer around the scrolling body. */
export const DialogShell: React.FC<DialogShellProps> = ({
  title,
  onClose,
  children,
  titleId,
  header,
  footer,
  width = '1060px',
  height = '760px',
  minWidth = '780px',
  minHeight = '480px',
  maxWidth = '96vw',
  maxHeight = '96vh',
  zIndex = 1600,
  scrollable = true,
  resizable = true,
  rounded = false,
  closeOnEscape = true,
  closeOnOverlayClick = false,
  className,
  headerClassName,
  contentClassName,
  footerClassName,
}) => {
  const generatedTitleId = useId();
  const resolvedTitleId = titleId ?? `dialog-title-${generatedTitleId}`;

  useEffect(() => {
    if (!closeOnEscape) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeOnEscape, onClose]);

  const stopPointerPropagation = (event: React.SyntheticEvent) => {
    event.stopPropagation();
  };

  return (
    <div
      className={dialogOverlayClass}
      style={{ zIndex, '--osdag-brand-green': OSDAG_BRAND_GREEN } as React.CSSProperties}
      onPointerDown={stopPointerPropagation}
      onMouseDown={stopPointerPropagation}
      onClick={
        closeOnOverlayClick
          ? (event) => {
              if (event.target === event.currentTarget) onClose();
            }
          : stopPointerPropagation
      }
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={resolvedTitleId}
        className={cx(
          dialogShellClass,
          rounded && 'rounded-[4px]',
          resizable && 'resize',
          className,
        )}
        style={{
          width,
          height,
          minWidth: `min(${typeof minWidth === "number" ? minWidth + "px" : minWidth}, ${maxWidth})`,
          minHeight: `min(${typeof minHeight === "number" ? minHeight + "px" : minHeight}, ${maxHeight})`,
          maxWidth,
          maxHeight,
        }}
        onPointerDown={stopPointerPropagation}
        onMouseDown={stopPointerPropagation}
        onClick={stopPointerPropagation}
      >
        <DraggableDialogTitleBar
          title={title}
          titleId={resolvedTitleId}
          onClose={onClose}
        />

        {header ? (
          <div className={cx(dialogHeaderClass, headerClassName)}>{header}</div>
        ) : null}

        <div
          className={cx(
            scrollable ? dialogScrollableContentClass : dialogFixedContentClass,
            contentClassName,
          )}
        >
          {children}
        </div>

        {footer ? (
          <div className={cx(dialogFooterClass, footerClassName)}>{footer}</div>
        ) : null}
      </div>
    </div>
  );
};
