import * as React from "react";
import styles from "./CustomTable.module.scss";
import EmptyState from "../EmptyState/EmptyState";
import { DataTable } from "primereact/datatable";
import { Column, ColumnProps } from "primereact/column";
import { DataTableRowClickEvent } from "primereact/datatable";

type ICustomTableProps<D = any> = {
  value: D[];
  loading: boolean;
  paginator: boolean;
  rows: number;
  dataKey: string;
  columns: ColumnProps[];
  emptyMessage: string;
  onRowClick?: (event: DataTableRowClickEvent) => void;

  expandedRows?: any;
  onRowToggle?: (e: any) => void;
  rowExpansionTemplate?: (rowData: any) => React.ReactNode;
  className?: string;
};

function CustomTable({
  value,
  loading,
  paginator,
  rows = 10,
  dataKey,
  columns = [],
  emptyMessage,
  onRowClick,
  expandedRows,
  onRowToggle,
  rowExpansionTemplate,
  className,
}: ICustomTableProps) {
  return (
    <DataTable
      value={value}
      dataKey={dataKey}
      loading={loading}
      paginator={paginator}
      rows={rows}
      scrollable
      scrollHeight="flex"
      expandedRows={expandedRows}
      onRowToggle={onRowToggle}
      rowExpansionTemplate={rowExpansionTemplate}
      // className={styles.dataTable}
      className={`${styles.dataTable} customDataTable ${className || ""}`}
      onRowClick={onRowClick}
      //emptyMessage={emptyMessage}
      emptyMessage={<EmptyState message={emptyMessage} />}
    >
      {columns.map((col, index) => (
        <Column key={col.field ?? index} {...col} />
      ))}
    </DataTable>
  );
}

export default CustomTable;
