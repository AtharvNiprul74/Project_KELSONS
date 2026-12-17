import { initials } from './clientUtils'

// Client names scrolling sideways; pauses when the mouse is over it
function ClientMarquee({ clients }) {
  if (!clients || clients.length === 0) return null
  // the list is shown twice so the scroll loops without a jump
  const items = [...clients, ...clients]
  const speed = Math.max(25, clients.length * 3)

  return (
    <div className="marquee" aria-label="Our clients">
      <div className="marquee-track" style={{ animationDuration: speed + 's' }}>
        {items.map((c, i) => (
          <div className="marquee-item" key={i} aria-hidden={i >= clients.length}>
            <span className="client-avatar">{initials(c.name)}</span>
            <span className="marquee-text">
              <span className="client-name">{c.name}</span>
              <span className="client-city">{c.city}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ClientMarquee
