import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Writes rows to an Excel workbook and downloads it.
export const generateExcel = (
  rows: object[],
  sheetName: string,
  columnWidths?: XLSX.ColInfo[],
): void => {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  if (columnWidths) worksheet["!cols"] = columnWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });

  saveAs(blob, `${sheetName}.xlsx`);
};
