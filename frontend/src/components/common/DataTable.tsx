import { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
};

export function DataTable<T>({ columns, data, empty = "No records found" }: { columns: Column<T>[]; data: T[]; empty?: string }) {
  return (
    <Card className="overflow-hidden shadow-none">
      <div className="overflow-x-auto erp-scrollbar">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead className="bg-app-background text-[11px] uppercase tracking-wide text-app-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="border-b border-app-border px-4 py-3 font-semibold">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-app-muted" colSpan={columns.length}>
                  {empty}
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr key={index} className="border-b border-app-border bg-white transition hover:bg-primary/5">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 align-middle text-app-text">
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
