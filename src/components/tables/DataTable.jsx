import React from 'react';
import { ArrowUpDown } from 'lucide-react';

export function DataTable({
  columns,
  rows,
  rowKey = (row) => row.id,
  sortKey,
  sortDirection,
  onSort,
  onRowClick,
  emptyState,
}) {
  if (!rows || rows.length === 0) {
    return emptyState || null;
  }

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-brand-border bg-brand-ivory/60 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.headerClassName || ''}`}>
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1 font-bold uppercase hover:text-brand-deep-rose"
                    >
                      {col.label}
                      <ArrowUpDown
                        className={`h-3.5 w-3.5 ${
                          sortKey === col.key ? 'text-brand-deep-rose' : 'opacity-50'
                        }`}
                      />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/80">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors hover:bg-pink-pale/30 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3.5 align-middle ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div
            key={rowKey(row)}
            onClick={() => onRowClick?.(row)}
            className="rounded-xl border border-brand-border bg-white p-4 space-y-2.5"
          >
            {columns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                <span className="font-semibold uppercase tracking-wider text-brand-muted">
                  {col.label}
                </span>
                <div className="text-right text-sm text-brand-ink">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
