import type { BuiltInTripGuide } from '../types/trip';

interface HeroBannerProps {
  trip: BuiltInTripGuide;
  onOpenPoster?: () => void;
}

export function HeroBanner({ trip, onOpenPoster }: HeroBannerProps) {
  return (
    <section className="hero-section" aria-label="行程概览">
      <div className="hero-card">
        <img
          src={trip.heroImage}
          alt={trip.heroAlt}
          className="hero-image"
          loading="eager"
        />
        <div className="hero-scrim">
          <div className="hero-top-row">
            <p className="hero-kicker">{trip.heroKicker}</p>
            {trip.posterImage && onOpenPoster && (
              <button
                id="open-poster-btn"
                type="button"
                className="hero-poster-btn"
                onClick={onOpenPoster}
              >
                查看 / 保存长海报
              </button>
            )}
          </div>
          <h1 className="hero-title">{trip.title}</h1>
          <p className="hero-subtitle">{trip.heroSubtitle}</p>
        </div>
      </div>

      <dl className="overview-strip">
        {trip.overview.map((item) => (
          <div key={item.id} className="overview-item">
            <dt className="overview-label">{item.label}</dt>
            <dd className="overview-value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
