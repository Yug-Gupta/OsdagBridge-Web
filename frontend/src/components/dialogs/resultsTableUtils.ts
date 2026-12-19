import writeXlsxFile, { type Row } from 'write-excel-file/browser';
import { OSDAG_BRAND_GREEN } from '../../types/outputDialogs';
import type { ResultsTableCategoryNode, ResultsTableContent } from '../../mock/resultsTablesData';

export type TreeCheckState = 'checked' | 'unchecked' | 'indeterminate';

export const ALL_GIRDERS_OPTION = 'All Girders';
export const ALL_LOAD_CASES_OPTION = 'All Load Cases';

const GIRDER_IDENTITY_HEADERS = new Set(['girder', 'girder id', 'member', 'member id']);
const LOAD_CASE_COLUMN_TABLES = new Set([
  'bending_moment_by_load_case',
  'shear_force_by_load_case',
]);
const GIRDER_TOKEN_RE = /G(?:irder)?\s*0*(\d+)/gi;

export function getAllLeafIds(nodes: ResultsTableCategoryNode[]): string[] {
  const ids: string[] = [];
  const traverse = (node: ResultsTableCategoryNode) => {
    if (!node.children || node.children.length === 0) {
      ids.push(node.id);
    } else {
      node.children.forEach(traverse);
    }
  };
  nodes.forEach(traverse);
  return ids;
}

export function getAllBranchIds(nodes: ResultsTableCategoryNode[]): string[] {
  const ids: string[] = [];
  const traverse = (node: ResultsTableCategoryNode) => {
    if (node.children && node.children.length > 0) {
      ids.push(node.id);
      node.children.forEach(traverse);
    }
  };
  nodes.forEach(traverse);
  return ids;
}

export function findNodeById(
  nodes: ResultsTableCategoryNode[],
  id: string,
): ResultsTableCategoryNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function getNodeLeafIds(node: ResultsTableCategoryNode): string[] {
  if (!node.children || node.children.length === 0) {
    return [node.id];
  }
  const ids: string[] = [];
  const traverse = (current: ResultsTableCategoryNode) => {
    if (!current.children || current.children.length === 0) {
      ids.push(current.id);
    } else {
      current.children.forEach(traverse);
    }
  };
  node.children.forEach(traverse);
  return ids;
}

export function filterTreeByLeafIds(
  nodes: ResultsTableCategoryNode[],
  leafIds: Set<string>,
): ResultsTableCategoryNode[] {
  const result: ResultsTableCategoryNode[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      const filteredChildren = filterTreeByLeafIds(node.children, leafIds);
      if (filteredChildren.length > 0) {
        result.push({
          ...node,
          children: filteredChildren,
        });
      }
    } else if (leafIds.has(node.id)) {
      result.push(node);
    }
  }
  return result;
}

export function getNodeCheckState(
  node: ResultsTableCategoryNode,
  checkedIds: Set<string>,
  allowedLeafIds?: Set<string>,
): TreeCheckState {
  const leafIds = allowedLeafIds
    ? getNodeLeafIds(node).filter((id) => allowedLeafIds.has(id))
    : getNodeLeafIds(node);

  if (leafIds.length === 0) return 'unchecked';
  const checkedCount = leafIds.filter((id) => checkedIds.has(id)).length;
  if (checkedCount === 0) return 'unchecked';
  if (checkedCount === leafIds.length) return 'checked';
  return 'indeterminate';
}

export function toggleNodeCheckState(
  node: ResultsTableCategoryNode,
  prev: Set<string>,
  allowedLeafIds?: Set<string>,
): Set<string> {
  const leafIds = allowedLeafIds
    ? getNodeLeafIds(node).filter((id) => allowedLeafIds.has(id))
    : getNodeLeafIds(node);

  const next = new Set(prev);
  const allChecked = leafIds.length > 0 && leafIds.every((id) => next.has(id));
  if (allChecked) {
    leafIds.forEach((id) => next.delete(id));
  } else {
    leafIds.forEach((id) => next.add(id));
  }
  return next;
}

export function parseGirderNumber(memberLabel: string): number | null {
  if (!memberLabel || memberLabel === ALL_GIRDERS_OPTION) return null;
  const match = memberLabel.match(/\d+/);
  if (!match) return null;
  const parsed = Number.parseInt(match[0], 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function formatMemberOptionLabel(member: string): string {
  const match = member.match(/^G0*(\d+)$/i);
  return match ? `Girder ${match[1]}` : member;
}

export function extractGirderNumbers(cellValue: unknown): number[] {
  const text = String(cellValue ?? '');
  const numbers: number[] = [];
  GIRDER_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = GIRDER_TOKEN_RE.exec(text)) !== null) {
    const parsed = Number.parseInt(match[1], 10);
    if (!Number.isNaN(parsed)) numbers.push(parsed);
  }
  return numbers;
}

/**
 * Filter preview and export data using the desktop table layout.
 * Desktop reference: ui/dialogs/generate_results_values_builder.py (filter_table).
 * - Load-case filtering narrows column-pair tables ("<LC> - Max / Min") or
 *   tables with an explicit "Load Case" column.
 * - Girder filtering narrows tables whose first column is a girder identity
 *   header ("Girder", "Girder ID", "Member", "Member ID"), keeping rows that
 *   either name the selected girder or name no girder at all.
 */
export function availableLoadCases(tables: Record<string, ResultsTableContent>): string[] {
  const cases = new Set<string>();
  for (const table of Object.values(tables)) {
    if (!LOAD_CASE_COLUMN_TABLES.has(table.id)) continue;
    for (const column of table.columns.slice(1)) {
      const separator = column.lastIndexOf(' - ');
      if (separator > 0) cases.add(column.slice(0, separator));
    }
  }
  return [...cases];
}

export function filterResultsTable(
  table: ResultsTableContent,
  selectedMember: string,
  selectedLoadCase: string,
): ResultsTableContent {
  let columns = [...table.columns];
  let rows = table.rows.map((row) => [...row]);

  if (selectedLoadCase && selectedLoadCase !== ALL_LOAD_CASES_OPTION) {
    if (LOAD_CASE_COLUMN_TABLES.has(table.id)) {
      const keepIndices = [0];
      columns.forEach((col, index) => {
        if (index === 0) return;
        const lastSep = col.lastIndexOf(' - ');
        const lcPrefix = lastSep >= 0 ? col.slice(0, lastSep) : col;
        if (lcPrefix === selectedLoadCase) {
          keepIndices.push(index);
        }
      });
      if (keepIndices.length > 1) {
        columns = keepIndices.map((idx) => columns[idx]);
        rows = rows.map((row) =>
          keepIndices.map((idx) => (idx < row.length ? row[idx] : '-')),
        );
      }

    }
  }

  const girderNo = parseGirderNumber(selectedMember);
  const firstHeader = columns[0]?.trim().toLowerCase() ?? '';
  if (girderNo !== null && GIRDER_IDENTITY_HEADERS.has(firstHeader)) {
    rows = rows.filter((row) => {
      const rowGirders = extractGirderNumbers(row[0] ?? '');
      return rowGirders.length === 0 || rowGirders.includes(girderNo);
    });
  }

  return {
    id: table.id,
    label: table.label,
    columns,
    rows,
  };
}

/** Reserve a unique worksheet name within the 31-character limit, including any suffix. */
function sanitizeSheetName(rawTitle: string, usedNames: Set<string>): string {
  const cleaned = rawTitle.replace(/[:\\/?*[\]]/g, '-').trim() || 'Sheet';
  let candidate = cleaned.slice(0, 31);
  let suffix = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    const tag = ` (${suffix})`;
    candidate = `${cleaned.slice(0, 31 - tag.length)}${tag}`;
    suffix += 1;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

/** Write one worksheet per table in preview order, as in ExportTablePage._export_excel (ui/dialogs/generate_results_dialog.py). */
export async function exportResultsToXlsx(
  tables: ResultsTableContent[],
  filename: string,
): Promise<void> {
  const usedSheetNames = new Set<string>();

  const sheets = tables.map((table) => {
    const sheetName = sanitizeSheetName(table.label, usedSheetNames);

    const colWidths = table.columns.map((col) => String(col).length);
    for (const row of table.rows) {
      row.forEach((val, idx) => {
        if (idx < colWidths.length) {
          colWidths[idx] = Math.max(colWidths[idx], String(val).length);
        }
      });
    }

    const columns = colWidths.map((w) => ({
      width: Math.min(Math.max(w + 4, 14), 50),
    }));

    const headerRow: Row = table.columns.map((header) => ({
      value: String(header),
      fontWeight: 'bold',
      fontSize: 11,
      textColor: '#FFFFFF',
      backgroundColor: OSDAG_BRAND_GREEN,
      borderColor: OSDAG_BRAND_GREEN,
      borderStyle: 'thin',
      align: 'center',
      alignVertical: 'center',
      wrap: true,
    }));

    const bodyRows: Row[] = table.rows.map((row, rowIndex) =>
      row.map((cell) => ({
        value: typeof cell === 'number' || typeof cell === 'string' ? cell : String(cell),
        fontSize: 10,
        textColor: '#2D2D2D',
        backgroundColor: rowIndex % 2 === 0 ? '#F4F9E3' : '#FFFFFF',
        borderColor: OSDAG_BRAND_GREEN,
        borderStyle: 'thin',
        align: 'center',
        alignVertical: 'center',
        wrap: true,
      })),
    );

    return {
      sheet: sheetName,
      columns,
      data: [headerRow, ...bodyRows],
    };
  });

  await writeXlsxFile(sheets).toFile(filename);
}
