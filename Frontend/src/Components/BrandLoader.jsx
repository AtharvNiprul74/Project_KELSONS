// Light loaders in the site's style.
//   variant "conveyor" (default): boxes moving along a belt, for the public pages
//   variant "gear": two simple gears turning, for the admin panel
//   variant "checklist": a checklist ticking off one item at a time, for enquiries
//   variant "envelope": an envelope with a letter
function BrandLoader({ variant = 'conveyor', label = 'Loading' }) {
  let visual
  if (variant === 'gear') {
    visual = (
      <div className="bl-gears" aria-hidden="true">
        <svg className="bl-gear bl-gear-a" viewBox="0 0 40 40" width="40" height="40">
          <circle cx="20" cy="20" r="13" fill="none" stroke="var(--navy)" strokeWidth="6" strokeDasharray="4.3 3.8" />
          <circle cx="20" cy="20" r="6" fill="none" stroke="var(--navy)" strokeWidth="2.5" />
        </svg>
        <svg className="bl-gear bl-gear-b" viewBox="0 0 40 40" width="28" height="28">
          <circle cx="20" cy="20" r="13" fill="none" stroke="var(--accent)" strokeWidth="6" strokeDasharray="4.3 3.8" />
          <circle cx="20" cy="20" r="6" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        </svg>
      </div>
    )
  } else if (variant === 'checklist') {
    visual = (
      <div className="bl-checklist" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div className="bl-check-row" key={i}>
            <span className="bl-check-box"><span className={'bl-tick bl-tick-' + i} /></span>
            <span className="bl-check-line" />
          </div>
        ))}
      </div>
    )
  } else if (variant === 'envelope') {
    visual = (
      <div className="bl-envelope" aria-hidden="true">
        <div className="bl-letter-paper" />
        <div className="bl-env-body" />
        <div className="bl-env-flap" />
      </div>
    )
  } else {
    visual = (
      <div className="bl-conveyor" aria-hidden="true">
        <span className="bl-belt" />
        <span className="bl-box" />
        <span className="bl-box bl-box-2" />
        <span className="bl-box bl-box-3" />
      </div>
    )
  }

  return (
    <div className="brand-loader" role="status" aria-live="polite">
      {visual}
      <span className="bl-text">{label}</span>
    </div>
  )
}

export default BrandLoader
