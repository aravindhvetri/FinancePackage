import type { Cell, Row } from "exceljs";
import { saveAs } from "file-saver";

export interface IExcelColumn<T> {
  header: string;
  value: (row: T) => string | number | undefined | null;
  // "amount" numbers get the row's currency symbol; "date" cells are centred.
  type?: "amount" | "date";
  // Adds the column up in the total rows.
  hasTotal?: boolean;
}

export interface IExcelOptions<T> {
  fileName: string;
  title: string;
  subtitle?: string;
  columns: IExcelColumn<T>[];
  rows: T[];
  getSymbol: (row: T) => string;
  // Detail rows can be collapsed under the row above and are not totalled.
  isDetailRow?: (row: T) => boolean;
}

const COLORS = {
  brand: "FF3F9F4E",
  white: "FFFFFFFF",
  text: "FF233447",
  muted: "FF64748B",
  stripe: "FFF1F7F2",
  total: "FFD9EFDC",
  border: "FFD5DDE3",
};

// Excel number format with Indian digit grouping, as shown on screen.
const amountFormat = (symbol: string): string => {
  const prefix = `"${symbol.replace(/"/g, "")}"`;
  return (
    `[>=10000000]${prefix}##\\,##\\,##\\,##0.00;` +
    `[>=100000]${prefix}##\\,##\\,##0.00;${prefix}##,##0.00`
  );
};

// Applies the border, fill and font shared by every table cell.
const styleCell = (
  cell: Cell,
  fill: string,
  color: string = COLORS.text,
  bold: boolean = false,
): void => {
  const line = { style: "thin" as const, color: { argb: COLORS.border } };
  cell.border = { top: line, left: line, bottom: line, right: line };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fill } };
  cell.font = { name: "Calibri", size: 11, bold, color: { argb: color } };
};

// Writes a styled table to an Excel workbook and downloads it.
export const generateExcel = async <T>({
  fileName,
  title,
  subtitle,
  columns,
  rows,
  getSymbol,
  isDetailRow,
}: IExcelOptions<T>): Promise<void> => {
  // Loaded only when someone exports, to keep the web part small.
  const { Workbook } = await import(
    /* webpackChunkName: 'exceljs' */ "exceljs"
  );
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet(fileName, {
    pageSetup: {
      orientation: "landscape",
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });
  const widths = columns.map((column) => column.header.length);

  const addBanner = (text: string, size: number, color: string): void => {
    const row = sheet.addRow([text]);
    sheet.mergeCells(row.number, 1, row.number, columns.length);
    row.height = size * 1.8;
    row.getCell(1).font = {
      name: "Calibri",
      size,
      bold: size > 12,
      color: { argb: color },
    };
    row.getCell(1).alignment = { vertical: "middle" };
  };

  addBanner(title, 16, COLORS.brand);
  const exportedOn = `Exported on ${new Date().toLocaleDateString("en-GB")}`;
  addBanner(
    subtitle ? `${subtitle}  |  ${exportedOn}` : exportedOn,
    10,
    COLORS.muted,
  );
  sheet.addRow([]);

  const header = sheet.addRow(columns.map((column) => column.header));
  header.height = 24;
  header.eachCell((cell) => {
    styleCell(cell, COLORS.brand, COLORS.white, true);
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });
  sheet.views = [{ state: "frozen", ySplit: header.number }];
  sheet.pageSetup.printTitlesRow = `${header.number}:${header.number}`;

  // Fills one table row and remembers the longest text of each column.
  const fillRow = (
    row: Row,
    values: (string | number | undefined | null)[],
    symbol: string,
    fill: string,
    color: string,
    bold: boolean,
  ): void => {
    columns.forEach((column, index) => {
      const value = values[index] ?? "";
      const cell = row.getCell(index + 1);
      const isAmount = column.type === "amount";
      cell.value = value;
      styleCell(cell, fill, color, bold);
      if (isAmount) cell.numFmt = amountFormat(symbol);
      cell.alignment = {
        vertical: "top",
        horizontal: isAmount
          ? "right"
          : column.type === "date"
            ? "center"
            : "left",
        wrapText: true,
      };

      const length =
        isAmount && typeof value === "number"
          ? value.toLocaleString("en-IN", { minimumFractionDigits: 2 }).length +
            symbol.length
          : String(value).length;
      widths[index] = Math.max(widths[index], length);
    });
  };

  const totals: { [symbol: string]: number[] } = {};
  let stripe = false;
  let hasDetailRows = false;

  rows.forEach((item) => {
    const isDetail = isDetailRow?.(item) ?? false;
    const symbol = getSymbol(item);
    const values = columns.map((column) => column.value(item));
    const row = sheet.addRow([]);

    if (isDetail) {
      hasDetailRows = true;
      row.outlineLevel = 1;
    } else {
      stripe = !stripe;
      totals[symbol] = totals[symbol] || columns.map(() => 0);
      values.forEach((value, index) => {
        if (typeof value === "number") totals[symbol][index] += value;
      });
    }

    fillRow(
      row,
      values,
      symbol,
      stripe ? COLORS.white : COLORS.stripe,
      isDetail ? COLORS.muted : COLORS.text,
      false,
    );
  });

  // Sorting would separate detail rows from their payment, so no filter then.
  // Do not set sheet.properties.outlineProperties: with fitToPage, exceljs
  // writes a file that Excel cannot open.
  if (!hasDetailRows) {
    sheet.autoFilter = {
      from: { row: header.number, column: 1 },
      to: { row: header.number + rows.length, column: columns.length },
    };
  }

  // One total row for each currency.
  if (columns.some((column) => column.hasTotal)) {
    const symbols = Object.keys(totals);
    symbols.forEach((symbol) => {
      const values = columns.map((column, index) => {
        if (column.hasTotal) {
          return Math.round(totals[symbol][index] * 100) / 100;
        }
        if (index > 0) return "";
        return symbols.length > 1 ? `Total (${symbol})` : "Total";
      });
      fillRow(
        sheet.addRow([]),
        values,
        symbol,
        COLORS.total,
        COLORS.text,
        true,
      );
    });
  }

  // Leave room for the filter arrow, so it does not cover the header text.
  const padding = hasDetailRows ? 4 : 7;
  widths.forEach((width, index) => {
    sheet.getColumn(index + 1).width = Math.min(
      Math.max(width + padding, 12),
      40,
    );
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${fileName}.xlsx`);
};
