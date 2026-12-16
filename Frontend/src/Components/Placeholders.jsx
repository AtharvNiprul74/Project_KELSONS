// Shown inside a page when a section has no content yet.
// kind: "table" (grid icon) or "list" (bullet icon)
export function EmptyState({ kind = 'table', title, text }) {
  return (
    <div className="empty-state">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {kind === 'list' ? (
          <>
            <circle cx="5" cy="7" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="5" cy="17" r="1.4" fill="currentColor" stroke="none" />
            <path d="M9 7h11M9 12h11M9 17h11" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 9h18M3 14h18M9 4v16" />
          </>
        )}
      </svg>
      <strong>{title}</strong>
      {text && <span>{text}</span>}
    </div>
  )
}

// Grey placeholder layout for a product page while its data loads
export function DetailSkeleton() {
  return (
    <div className="detail-skeleton" aria-hidden="true">
      <div className="row g-4">
        <div className="col-md-6">
          <div className="skel skel-photo" />
        </div>
        <div className="col-md-6">
          <div className="skel skel-line w70 skel-heading" />
          <div className="skel-bullet"><span className="skel-dot" /><span className="skel skel-line" /></div>
          <div className="skel-bullet"><span className="skel-dot" /><span className="skel skel-line w90" /></div>
          <div className="skel-bullet"><span className="skel-dot" /><span className="skel skel-line w60" /></div>
          <div className="skel skel-btn mt-4" />
        </div>
      </div>
      <div className="skel skel-line w40 mt-5" />
      <div className="skel-table">
        {[0, 1, 2, 3].map((i) => (
          <div className="skel-table-row" key={i}>
            <span className="skel" />
            <span className="skel" />
            <span className="skel" />
          </div>
        ))}
      </div>
    </div>
  )
}
