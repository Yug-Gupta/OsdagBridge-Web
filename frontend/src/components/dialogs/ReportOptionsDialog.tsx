/**
 * ReportOptionsDialog.tsx
 *
 * Collect project details, reusable profiles and chapter selections for a report request.
 * Desktop reference: ui/dialogs/report_options.py (ReportOptionsDialog).
 */

import React, { useEffect, useRef, useState } from 'react';
import { outputDialogDataSource } from '../../services/outputDialogs';
import { useBridgeStore } from '../../store/useBridgeStore';
import type { FrontendReportRequestDraft, ReportChapterOption } from '../../types/outputDialogs';
import { DraggableDialogTitleBar } from './DialogFrame';
import { DialogShell } from './DialogShell';

/**
 * Canonical report chapters matching desktop ReportOptionsDialog._REPORT_CHAPTERS.
 * Locked chapters are always included and cannot be unchecked.
 */
const REPORT_CHAPTERS: readonly ReportChapterOption[] = [
  { label: 'Executive Summary', key: 'exec_summary', locked: true },
  { label: 'Chapter 1 — Project Information', key: 'project_info', locked: true },
  { label: 'Chapter 2 — Input Parameters', key: 'input_parameters', locked: true },
  { label: 'Chapter 3 — Loads & Load Combinations', key: 'loads', locked: true },
  { label: 'Chapter 4 — Analysis Results', key: 'analysis', locked: false },
  { label: 'Chapter 5 — Design Checks', key: 'design_checks', locked: false },
  { label: 'Chapter 6 — Drawings & Visualizations', key: 'drawings', locked: false },
  { label: 'Chapter 7 — Material Take-off & Quantities', key: 'quantities', locked: false },
  { label: 'Chapter 8 — Standards & Assumptions', key: 'standards', locked: false },
  { label: 'Chapter 9 — Design Log', key: 'design_log_window', locked: false },
  { label: 'Chapter 10 — References', key: 'references', locked: false },
];

interface ReportFormState {
  projectName: string;
  designer: string;
  reviewer: string;
  organisationName: string;
  organisationLogo: string;
  client: string;
  jobNumber: string;
  reportVersion: string;
  comments: string;
}

const INITIAL_REPORT_FORM_STATE: ReportFormState = {
  projectName: '',
  designer: '',
  reviewer: '',
  organisationName: '',
  organisationLogo: '',
  client: '',
  jobNumber: '',
  reportVersion: '',
  comments: '',
};

function createInitialSectionSelection(): Record<string, boolean> {
  return Object.fromEntries(REPORT_CHAPTERS.map((chapter) => [chapter.key, true]));
}

function getCheckedLeafSections(sections: Record<string, boolean>) {
  return REPORT_CHAPTERS.filter(
    (chapter) => chapter.locked || Boolean(sections[chapter.key]),
  ).map((chapter) => chapter.key);
}

/** Build the web report draft from the form and selected chapters, including locked chapters. */
function buildRequest(
  form: ReportFormState,
  sections: Record<string, boolean>,
  mode: 'preview' | 'save',
): FrontendReportRequestDraft {
  const selectedSections = getCheckedLeafSections(sections);

  return {
    mode,
    metadata: {
      projectName: form.projectName.trim(),
      designer: form.designer.trim(),
      reviewer: form.reviewer.trim(),
      client: form.client.trim(),
      organisationName: form.organisationName.trim(),
      reportVersion: form.reportVersion.trim(),
      jobNumber: form.jobNumber.trim(),
      additionalComments: form.comments.trim(),
      logoNameOrPath: form.organisationLogo.trim() || null,
      reportDate: new Date().toLocaleDateString('sv-SE'),
    },
    options: {
      sections: selectedSections,
      includeFigures: selectedSections.includes('drawings'),
      includeToc: true,
      includePdf: true,
    },
  };
}

// ── Desktop `.tex` Profile Format Helpers ────────────────────────────────────

const PROFILE_FIELDS: readonly { key: string; formKey: keyof ReportFormState; label: string }[] = [
  { key: 'ProjectName', formKey: 'projectName', label: 'Project Name' },
  { key: 'Designer', formKey: 'designer', label: 'Designer' },
  { key: 'Reviewer', formKey: 'reviewer', label: 'Reviewer' },
  { key: 'OrganisationName', formKey: 'organisationName', label: 'Organisation / Design Team Name' },
  { key: 'OrganisationLogo', formKey: 'organisationLogo', label: 'Organisation Logo Path' },
];

const PROFILE_FIELD_RE = /\\ProfileField\{([^}]+)\}\{([^}]*)\}/g;

// Braces delimit arguments in the desktop profile format and cannot round-trip inside a field value.
function sanitizeProfileValue(value: string): string {
  return value.replace(/[{}]/g, '').trim();
}

function getProfileData(form: ReportFormState) {
  return PROFILE_FIELDS.map(({ key, formKey, label }) => ({ key, label, value: form[formKey].trim() }));
}

function serializeTeXProfile(fields: ReturnType<typeof getProfileData>, now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const lines = [
    '%% OsdagBridge — Design Report Profile',
    `%% Generated: ${timestamp}`,
    '%%',
    '%% This file stores Project & Team Information for re-use.',
    '%% Do not edit the \\ProfileField lines manually unless',
    '%% you know what you are doing.',
    '',
  ];

  for (const { key, value, label } of fields) {
    const safeVal = sanitizeProfileValue(value);
    lines.push(`\\ProfileField{${key}}{${safeVal}}  % ${label}`);
  }

  return `${lines.join('\n')}\n`;
}

function parseTeXProfile(content: string): Partial<ReportFormState> | null {
  const parsed: Record<string, string> = {};
  PROFILE_FIELD_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PROFILE_FIELD_RE.exec(content)) !== null) {
    parsed[match[1]] = match[2];
  }

  if (Object.keys(parsed).length === 0) {
    return null;
  }

  return {
    projectName: parsed.ProjectName ?? '',
    designer: parsed.Designer ?? '',
    reviewer: parsed.Reviewer ?? '',
    organisationName: parsed.OrganisationName ?? '',
    organisationLogo: parsed.OrganisationLogo ?? '',
  };
}

interface ReportAlertState {
  title: string;
  message: string;
  tone: 'warning' | 'critical' | 'info';
  draft?: FrontendReportRequestDraft;
}

const inputClass =
  'h-7 w-full rounded-[6px] border border-input-border bg-input px-2 py-1 text-[12px] text-main outline-none focus-visible:border-[var(--osdag-brand-green)]';

const labelClass = 'text-[12px] font-normal text-main';

const fieldsetClass =
  'flex flex-col gap-2.5 rounded-[6px] border border-border px-3 pb-3 pt-2';

const legendClass = 'px-1.5 text-[12px] font-semibold text-report-legend';

const ghostBtnClass =
  'min-w-[68px] cursor-pointer rounded-[6px] border border-border bg-surface px-3.5 py-1.5 text-[12px] font-semibold text-main transition-colors hover:bg-grouped active:bg-grouped focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]';

const primaryBtnClass =
  'min-w-[68px] cursor-pointer rounded-[6px] border border-[var(--osdag-brand-green)] bg-surface px-3.5 py-1.5 text-[12px] font-semibold text-main transition-colors hover:bg-[var(--osdag-brand-green)] hover:text-white active:bg-[var(--osdag-green-dark)] active:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]';

export const ReportOptionsDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isReportModalOpen);
  return isOpen ? <ReportOptions /> : null;
};

function ReportOptions() {
  const setOpen = useBridgeStore((s) => s.setReportModalOpen);

  const [page, setPage] = useState<1 | 2>(1);
  const [form, setForm] = useState<ReportFormState>(INITIAL_REPORT_FORM_STATE);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [sections, setSections] = useState<Record<string, boolean>>(
    createInitialSectionSelection,
  );
  const [alertState, setAlertState] = useState<ReportAlertState | null>(null);

  const logoFile = useRef<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);

  // Dismiss inner alert on Escape before DialogShell closes.
  useEffect(() => {
    if (!alertState) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setAlertState(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [alertState]);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    };
  }, [logoPreviewUrl]);


  const updateField = <K extends keyof ReportFormState>(
    key: K,
    value: ReportFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  function setupPage1() {
    return (
      <div className="flex flex-col gap-3">

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Project &amp; Team Information</legend>

          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
            <label htmlFor="report-project-name" className={labelClass}>
              Project Name :
            </label>
            <input
              id="report-project-name"
              type="text"
              value={form.projectName}
              onChange={(e) => updateField('projectName', e.target.value)}
              className={inputClass}
            />

            <label htmlFor="report-designer" className={labelClass}>
              Designer :
            </label>
            <input
              id="report-designer"
              type="text"
              value={form.designer}
              onChange={(e) => updateField('designer', e.target.value)}
              className={inputClass}
            />

            <label htmlFor="report-reviewer" className={labelClass}>
              Reviewer :
            </label>
            <input
              id="report-reviewer"
              type="text"
              value={form.reviewer}
              onChange={(e) => updateField('reviewer', e.target.value)}
              className={inputClass}
            />

            <span aria-hidden="true" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => profileInputRef.current?.click()}
                className={ghostBtnClass}
              >
                Use Profile
              </button>
              <button
                type="button"
                onClick={saveProfile}
                className={ghostBtnClass}
              >
                Save Profile
              </button>
            </div>

            <label htmlFor="report-organisation" className={labelClass}>
              Organisation / Design Team Name :
            </label>
            <input
              id="report-organisation"
              type="text"
              value={form.organisationName}
              onChange={(e) => updateField('organisationName', e.target.value)}
              className={inputClass}
            />

            <label htmlFor="report-logo" className={labelClass}>
              Organisation Logo :
            </label>
            <div className="flex items-center gap-2">
              <input
                id="report-logo"
                type="text"
                value={form.organisationLogo}
                onChange={(e) => {
                  if (logoPreviewUrl) {
                    URL.revokeObjectURL(logoPreviewUrl);
                    logoFile.current = null;
                    setLogoPreviewUrl(null);
                  }
                  updateField('organisationLogo', e.target.value);
                }}
                aria-label="Organisation logo file name"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className={ghostBtnClass}
              >
                Browse
              </button>
            </div>
          </div>

          {logoPreviewUrl ? (
            <div className="mt-1 flex items-center justify-end gap-2">
              <img
                src={logoPreviewUrl}
                alt="Selected organisation logo preview"
                className="h-8 max-w-[120px] rounded border border-border object-contain p-0.5"
              />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(logoPreviewUrl);
                  logoFile.current = null;
                  setLogoPreviewUrl(null);
                  updateField('organisationLogo', '');
                }}
                className="cursor-pointer border-0 bg-transparent text-[11px] text-muted underline hover:text-main"
              >
                Clear logo
              </button>
            </div>
          ) : null}
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Client &amp; Job Information</legend>

          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
            <label htmlFor="report-client" className={labelClass}>
              Client Name &amp; Organisation :
            </label>
            <input
              id="report-client"
              type="text"
              value={form.client}
              onChange={(e) => updateField('client', e.target.value)}
              className={inputClass}
            />

            <label htmlFor="report-job-number" className={labelClass}>
              Job Number :
            </label>
            <input
              id="report-job-number"
              type="text"
              value={form.jobNumber}
              onChange={(e) => updateField('jobNumber', e.target.value)}
              className={inputClass}
            />

            <label htmlFor="report-version" className={labelClass}>
              Report Version :
            </label>
            <input
              id="report-version"
              type="text"
              value={form.reportVersion}
              onChange={(e) => updateField('reportVersion', e.target.value)}
              className={inputClass}
            />
          </div>
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>Additional Comments</legend>
          <textarea
            aria-label="Additional Comments"
            value={form.comments}
            onChange={(e) => updateField('comments', e.target.value)}
            className="min-h-[84px] w-full resize-y rounded-[6px] border border-input-border bg-input px-2 py-1.5 text-[12px] text-main outline-none focus-visible:border-[var(--osdag-brand-green)]"
          />
        </fieldset>
      </div>
    );
  }

  function setupPage2() {
    return (
      <div className="flex flex-col gap-2.5">
        <h2 className="m-0 text-[15px] font-bold text-main">
          Customize Report Sections
        </h2>
        <p className="m-0 text-[12px] text-sub">
          Select the chapters to include in the report.
        </p>

        <div
          role="group"
          aria-label="Report Chapters"
          className="flex flex-col gap-1.5 rounded-[6px] border border-border bg-surface px-3 py-2.5"
        >
          {REPORT_CHAPTERS.map((chapter) => {
            const checked = chapter.locked ? true : Boolean(sections[chapter.key]);
            return (
              <label
                key={chapter.key}
                className={`flex select-none items-center gap-2.5 py-0.5 text-[12px] ${
                  chapter.locked
                    ? 'cursor-not-allowed text-[#8a8a8a]'
                    : 'cursor-pointer text-main'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={chapter.locked}
                  onChange={() => toggleSection(chapter.key, chapter.locked)}
                  className="h-4 w-4 cursor-pointer accent-[var(--osdag-brand-green)] disabled:cursor-not-allowed"
                />
                <span>{chapter.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  const browseLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!/\.(png|jpe?g)$/i.test(file.name)) {
      setAlertState({
        title: 'Invalid Logo File',
        message: 'Please select a PNG or JPEG image file (.png, .jpg, .jpeg).',
        tone: 'warning',
      });
      return;
    }

    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl);
    }
    logoFile.current = file;
    setLogoPreviewUrl(URL.createObjectURL(file));
    updateField('organisationLogo', file.name);
  };

  const saveProfile = () => {
    const fields = getProfileData(form);
    if (!fields.some(field => field.value)) {
      setAlertState({
        title: 'Empty Profile',
        message: 'Please fill in at least one field before saving a profile.',
        tone: 'critical',
      });
      return;
    }

    const content = serializeTeXProfile(fields);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'OsdagBridge_Profile.tex';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setAlertState({
      title: 'Profile Saved',
      message:
        'Profile exported as OsdagBridge_Profile.tex in your browser downloads folder.',
      tone: 'info',
    });
  };

  const loadProfile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const content = await file.text();
      const parsed = parseTeXProfile(content);
      if (!parsed) {
        setAlertState({
          title: 'Invalid Profile',
          message:
            'The selected file does not contain any valid OsdagBridge profile data.',
          tone: 'warning',
        });
        return;
      }

      if (logoPreviewUrl) {
        URL.revokeObjectURL(logoPreviewUrl);
        logoFile.current = null;
        setLogoPreviewUrl(null);
      }

      setForm((prev) => ({
        ...prev,
        projectName: parsed.projectName ?? '',
        designer: parsed.designer ?? '',
        reviewer: parsed.reviewer ?? '',
        organisationName: parsed.organisationName ?? '',
        organisationLogo: parsed.organisationLogo ?? '',
      }));
    } catch {
      setAlertState({
        title: 'Read Error',
        message: 'Could not read the selected profile file.',
        tone: 'critical',
      });
    }
  };

  const goNext = () => setPage(2);
  const goBack = () => setPage(1);
  const previewPdf = () => generateReport('preview');
  const savePdf = () => generateReport('save');

  const generateReport = async (mode: 'preview' | 'save') => {
    const draft = buildRequest(form, sections, mode);
    try {
      const result = await outputDialogDataSource.generateReport(draft, logoFile.current);
      if (result.status !== 'ready') {
        setAlertState({ title: mode === 'preview' ? 'Preview PDF Unavailable' : 'Save PDF Unavailable', message: result.message, tone: 'info', draft });
        return;
      }
      const url = URL.createObjectURL(result.data);
      const link = document.createElement('a');
      link.href = url;
      if (mode === 'save') link.download = 'Design Report.pdf';
      else { link.target = '_blank'; link.rel = 'noopener'; }
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      setAlertState({ title: 'Report generation failed', message: error instanceof Error ? error.message : 'Could not generate the report.', tone: 'critical' });
    }
  };

  const toggleSection = (key: string, locked: boolean) => {
    if (locked) return;
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const footerContent =
    page === 1 ? (
      <div className="flex w-full items-center justify-end gap-2">
        <button type="button" onClick={goNext} className={primaryBtnClass}>
          Next
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className={ghostBtnClass}
        >
          Cancel
        </button>
      </div>
    ) : (
      <div className="flex w-full items-center justify-between gap-2">
        <button
          type="button"
          onClick={previewPdf}
          className={ghostBtnClass}
        >
          Preview PDF
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goBack}
            className={ghostBtnClass}
          >
            Back
          </button>
          <button
            type="button"
            onClick={savePdf}
            className={primaryBtnClass}
          >
            Save PDF
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={ghostBtnClass}
          >
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <DialogShell
      title={page === 1 ? 'Design Report' : 'Customize Report'}
      onClose={() => setOpen(false)}
      width="520px"
      height="650px"
      minWidth="460px"
      minHeight="480px"
      zIndex={1700}
      scrollable={true}
      resizable={true}
      rounded={false}
      closeOnEscape={alertState === null}
      contentClassName="px-[18px] py-3"
      footerClassName="border-t-0 bg-surface px-[18px] pb-3.5 pt-2"
      footer={footerContent}
    >
      {/* Hidden native file inputs for Logo Browse and `.tex` Profile Load */}
      <input
        ref={logoInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        onChange={browseLogo}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />
      <input
        ref={profileInputRef}
        type="file"
        accept=".tex,.txt"
        onChange={loadProfile}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {page === 1 ? setupPage1() : setupPage2()}

      {alertState ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="report-alert-title"
          aria-describedby="report-alert-message"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
        >
          <div className="flex w-full max-w-[410px] flex-col overflow-hidden border border-[var(--osdag-brand-green)] bg-surface shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
            <DraggableDialogTitleBar
              title={alertState.title}
              titleId="report-alert-title"
              onClose={() => setAlertState(null)}
            />
            <div className="flex flex-col gap-3 px-5 pb-4 pt-4">
              <div className="flex items-start gap-3">
                <img
                  src={
                    alertState.tone === 'critical'
                      ? '/vectors/msg_critical.svg'
                      : '/vectors/msg_warning.svg'
                  }
                  alt={alertState.tone === 'critical' ? 'Critical' : 'Notice'}
                  width={28}
                  height={28}
                  className="mt-0.5 block shrink-0"
                />
                <div className="flex flex-col gap-2">
                  <p
                    id="report-alert-message"
                    className="m-0 text-[12px] leading-snug text-main"
                  >
                    {alertState.message}
                  </p>
                  {alertState.draft ? (
                    <div className="rounded border border-border bg-grouped px-2.5 py-2 text-[11px] text-sub">
                      <div>
                        <strong className="text-main">Project:</strong>{' '}
                        {alertState.draft.metadata.projectName || 'Unspecified'}
                      </div>
                      <div>
                        <strong className="text-main">Chapters Selected:</strong>{' '}
                        {alertState.draft.options.sections.length} / {REPORT_CHAPTERS.length}
                      </div>
                      <div>
                        <strong className="text-main">Include Figures:</strong>{' '}
                        {alertState.draft.options.includeFigures ? 'Yes' : 'No'}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setAlertState(null)}
                  className="dialog-ok-btn h-7 min-w-[56px] px-3"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </DialogShell>
  );
};
