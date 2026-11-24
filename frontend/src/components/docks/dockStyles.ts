/**
 * dockStyles.ts
 *
 * Shared Tailwind class tokens for the Input Dock and Output Dock so both
 * docks use the exact same desktop-matching scrollbar, group box, heading and
 * field-label styling. Keep dock-specific styling here instead of duplicating
 * utility strings across components.
 */

/** Desktop-style always-visible vertical scrollbar (8px track, grey thumb). */
export const dockScrollAreaClass = [
  'osdag-scrollbar relative flex-1 min-h-0 overflow-y-scroll overflow-x-hidden',
  'border-y border-[#909090] px-[5px] py-3',
  '[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:border-0 [&::-webkit-scrollbar]:bg-[#f0f0f0]',
  '[&::-webkit-scrollbar-track]:bg-[#f0f0f0]',
  '[&::-webkit-scrollbar-thumb]:min-h-[20px] [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:bg-[#c0c0c0]',
  '[&::-webkit-scrollbar-thumb:hover]:bg-[#a0a0a0] [&::-webkit-scrollbar-thumb:active]:bg-[#808080]',
  '[&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-corner]:bg-transparent',
].join(' ');

/** Bordered group box that hosts a floating legend-style heading. */
export const dockGroupBoxClass =
  'relative mt-3 rounded-[4px] border border-accent bg-surface px-2 pb-2 pt-2.5';

/** Floating group heading that sits on the top border (desktop QGroupBox title). */
export const dockGroupHeadingClass =
  'absolute -top-2 left-2 z-10 select-none bg-surface px-1 text-[10px] font-bold leading-none text-main';

/** Variant for subgroup titles that the desktop renders as regular labels. */
export const dockGroupHeadingNormalClass =
  'absolute -top-2 left-2 z-10 select-none bg-surface px-1 text-[10px] font-normal leading-none text-main';

/** Large expandable-section heading (Superstructure / Substructure). */
export const dockSectionHeadingClass = 'text-[13px] font-bold text-main';

/** Bordered expandable section container. */
export const dockSectionBoxClass = 'rounded-[5px] border border-accent bg-surface p-2.5';

/** Regular field / column label: black, normal weight. */
export const dockFieldLabelClass = 'shrink-0 text-xs font-normal leading-tight text-main';

/** Output dock field column width (desktop label minimum width). */
export const dockFieldLabelWidth = 'w-[95px] min-w-[95px] max-w-[95px]';

/** Shared dropdown styling for dock fields. */
export const dockSelectClass =
  'h-7 min-h-[28px] cursor-pointer appearance-none rounded-[5px] border border-input-border bg-input py-0.5 pl-2 pr-7 text-xs text-main outline-none focus:border-border-focus focus:ring-1 focus:ring-border-focus bg-[image:var(--select-arrow)] bg-[right_6px_center] bg-no-repeat bg-[length:16px_16px] disabled:bg-input-disabled disabled:text-input-disabled-text disabled:cursor-not-allowed';
