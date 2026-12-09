import React from 'react';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns = [],
  data = [],
  rowKey = (row, idx) => row?._id || row?.id || idx,
  loading = false,
  skeletonRows = 4,
  emptyTitle = 'No Records Found',
  emptySubtitle = '',
  emptyIcon = 'inbox',
  emptyActionNode = null,
  emptyMessage = null,
  containerStyle = { border: 'none', borderRadius: 0 }
}) {
  const resolveKey = (row, idx) =>
    typeof rowKey === 'function' ? rowKey(row, idx) : row?.[rowKey] || idx;

  return (
    <div className="table-container" style={containerStyle}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key || col.header} style={col.headerStyle}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: skeletonRows }).map((_, rIdx) => (
              <tr key={`skeleton-${rIdx}`}>
                {columns.map((col, cIdx) => (
                  <td key={`${rIdx}-${col.key || cIdx}`}>
                    <div className="skeleton skeleton-text" style={{ width: cIdx === 0 ? '70%' : '55%' }} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length || 1} className="text-center text-muted py-8 text-xs">
                {emptyMessage || (
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    subtitle={emptySubtitle}
                    actionNode={emptyActionNode}
                  />
                )}
              </td>
            </tr>
          ) : (
            data.map((row, rIdx) => (
              <tr key={resolveKey(row, rIdx)}>
                {columns.map((col) => (
                  <td
                    key={col.key || col.header}
                    className={col.cellClassName}
                    style={col.cellStyle}
                  >
                    {col.render ? col.render(row, rIdx) : row?.[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
