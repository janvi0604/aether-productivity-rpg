import React from 'react';

/**
 * Reusable Pagination component for lists and REST API search results.
 */
export const Pagination = ({ currentPage, totalPages, onPageChange, totalItems, itemLabel = 'items' }) => {
  if (totalPages <= 1 && !totalItems) return null;

  const pages = [];
  const startPage = Math.max(1, currentPage - 1);
  const endPage = Math.min(totalPages, currentPage + 1);

  for (let p = startPage; p <= endPage; p++) {
    pages.push(p);
  }

  return (
    <nav className="aether-pagination" aria-label="Pagination">
      {typeof totalItems === 'number' && (
        <span className="pagination-meta">
          Page {currentPage} of {totalPages} ({totalItems} {itemLabel})
        </span>
      )}

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          ← Prev
        </button>

        {startPage > 1 && (
          <>
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(1)}
            >
              1
            </button>
            {startPage > 2 && <span className="pagination-ellipsis">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`pagination-btn ${p === currentPage ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="pagination-ellipsis">…</span>}
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          className="pagination-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next →
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
