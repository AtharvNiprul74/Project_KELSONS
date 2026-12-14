import { useEffect, useState } from 'react'
import { banners } from '../data/images'
import company from '../data/company'

// How long each banner stays on screen before moving to the next one (milliseconds)
const AUTO_SLIDE_DELAY = 5000

function Banner() {
  const [index, setIndex] = useState(0)
  const last = banners.length - 1

  const prev = () => setIndex(index === 0 ? last : index - 1)
  const next = () => setIndex(index === last ? 0 : index + 1)

  // Move to the next banner automatically. The timer restarts every time the
  // banner changes, so a manual click also gives the new banner a full delay.
  useEffect(() => {
    if (banners.length < 2) return
    const timer = setTimeout(() => {
      setIndex((i) => (i === last ? 0 : i + 1))
    }, AUTO_SLIDE_DELAY)
    return () => clearTimeout(timer)
  }, [index, last])

  return (
    <section className="banner">
      {/* key={index} re-mounts the image so the fade-in animation plays on every change */}
      <img key={index} src={banners[index]} alt={'Banner ' + (index + 1)} className="banner-img" />
      <div className="banner-overlay">
        <div className="container">
          <p className="banner-kicker">{company.since}</p>
          <h1 className="banner-title">{company.tagline}</h1>
          <a href="#products" className="btn-brand">View Products</a>
        </div>
      </div>

      <button className="banner-btn left" onClick={prev} aria-label="Previous">&#8249;</button>
      <button className="banner-btn right" onClick={next} aria-label="Next">&#8250;</button>

      <div className="banner-dots">
        {banners.map((b, i) => (
          <span key={i} className={'dot' + (i === index ? ' active' : '')} onClick={() => setIndex(i)}></span>
        ))}
      </div>
    </section>
  )
}

export default Banner
