/**
 * outputDialogs.ts
 *
 * Provide synchronous selector options and load dialog data from the active web provider.
 * The fixture provider returns an unavailable result for PDF requests.
 * Desktop reference: ui/template_page.py (CustomWindow.open_report_dialog) for report handling.
 */

import { useEffect, useState } from 'react';
import { MOCK_RESULTS_TABLES, RESULTS_TABLE_TREE } from '../mock/resultsTablesData';
import type { ResultsTableCategoryNode, ResultsTableContent } from '../mock/resultsTablesData';
import type { FrontendReportRequestDraft } from '../types/outputDialogs';
import type {
  DeckDesignSummaryData,
  SteelDesignSummaryData,
  OutputDataState,
  TransverseDesignSummaryData,
} from '../types/outputDialogs';
import {
  getMockTransverseDesign,
  hasMockSteelDesign,
  mockDeckDesignData,
  mockMemberIds,
  mockRawLoadCases,
  mockSteelDesignData,
} from '../mock/mockOutputData';

export type { SteelDesignSummaryData } from '../types/outputDialogs';
export type { TransverseDesignSummaryData };
export type { SteelDesignSelection, SteelDesignPropertyKey } from '../types/outputDialogs';

const isDisplayLoadCase = (loadCase: string) =>
  !loadCase.toLowerCase().includes('at global position');

export const mockDesignLoadCases: readonly string[] =
  mockRawLoadCases.filter(isDisplayLoadCase);

export interface ResultsSnapshot {
  tree: ResultsTableCategoryNode[];
  tables: Record<string, ResultsTableContent>;
}

type Reply<T> = OutputDataState<T> | Promise<OutputDataState<T>>;

export interface OutputDialogDataSource {
  listMembers(): readonly string[];
  listRawLoadCases(): readonly string[];
  listDesignLoadCases(): readonly string[];
  getSteelDesignSummary(
    member: string,
    loadCase: string,
    signal: AbortSignal,
  ): Reply<SteelDesignSummaryData>;
  getTransverseDesignSummary(
    girderPair: string,
    loadCase: string,
    signal: AbortSignal,
  ): Reply<TransverseDesignSummaryData>;
  getDeckDesignSummary(signal: AbortSignal): Reply<DeckDesignSummaryData>;
  getResults(signal: AbortSignal): Reply<ResultsSnapshot>;
  generateReport(request: FrontendReportRequestDraft, logo: File | null): Reply<Blob>;
}

export const mockOutputDialogDataSource: OutputDialogDataSource = {
  listMembers: () => mockMemberIds,
  listRawLoadCases: () => mockRawLoadCases,
  listDesignLoadCases: () => mockDesignLoadCases,
  getSteelDesignSummary: (member, loadCase) => {
    if (!member || !loadCase) {
      return {
        status: 'empty',
        message: 'Select a member and load combination to view steel design results.',
      };
    }
    if (!hasMockSteelDesign(member, loadCase)) {
      return {
        status: 'empty',
        message: `No steel design results are available for ${member} / ${loadCase}.`,
      };
    }
    return { status: 'ready', data: mockSteelDesignData };
  },
  getTransverseDesignSummary: (girderPair, loadCase) => {
    if (!girderPair || !loadCase) {
      return {
        status: 'empty',
        message: 'Select a girder pair and load combination to view transverse design results.',
      };
    }
    const data = getMockTransverseDesign(girderPair, loadCase);
    if (!data) {
      return {
        status: 'empty',
        message: `No transverse design results are available for ${girderPair} / ${loadCase}.`,
      };
    }
    return { status: 'ready', data };
  },
  getDeckDesignSummary: () => {
    if (!mockDeckDesignData.reinforcement.length) {
      return {
        status: 'empty',
        message: 'No deck design results are available.',
      };
    }
    const deckOverhang = mockDeckDesignData.properties.deck_overhang;
    return {
      status: 'ready',
      data: {
        properties: {
          reinforcementYield: mockDeckDesignData.properties.reinforcementYield,
          deckGrade: mockDeckDesignData.properties.deck_grade,
          deckThickness: mockDeckDesignData.properties.deck_thickness,
          deckOverhang,
        },
        reinforcement: mockDeckDesignData.reinforcement,
        longitudinalReinforcement: mockDeckDesignData.reinforcement.find(row => row.id === 'longitudinal') ?? null,
        hasOverhang: Number(deckOverhang) > 0,
        drawing: {
          bottomEffectiveDepth: mockDeckDesignData.reinforcement.find(row => row.id === 'bottom')?.effectiveDepth ?? 0,
          topEffectiveDepth: mockDeckDesignData.reinforcement.find(row => row.id === 'top')?.effectiveDepth ?? 0,
        },
        utilizationValues: Object.fromEntries(
          mockDeckDesignData.utilizations.map((u) => [u.key, u.percent]),
        ),
        designCheckText: mockDeckDesignData.designCheckText,
      },
    };
  },
  getResults: () => ({ status: 'ready', data: { tree: RESULTS_TABLE_TREE, tables: MOCK_RESULTS_TABLES } }),
  generateReport: () => ({
    status: 'empty',
    message: 'PDF generation requires the backend report service. No PDF file was created.',
  }),
};

export const outputDialogDataSource = mockOutputDialogDataSource;

/** Use a stable loader per selection so late responses cannot replace the current result. */
export function useOutputRequest<T>(enabled: boolean, load: (signal: AbortSignal) => Reply<T>) {
  const [response, setResponse] = useState<{ load: typeof load; value: OutputDataState<T> }>();
  useEffect(() => {
    if (!enabled) {
      setResponse(undefined);
      return;
    }
    const controller = new AbortController();
    async function read() {
      let value: OutputDataState<T>;
      try {
        value = await load(controller.signal);
      } catch (error) {
        value = { status: 'error', message: error instanceof Error ? error.message : 'Unable to load design results.' };
      }
      if (!controller.signal.aborted) setResponse({ load, value });
    }
    void read();
    return () => controller.abort();
  }, [enabled, load]);
  return enabled && response?.load === load ? response.value : { status: 'loading' as const, message: 'Loading results…' };
}
