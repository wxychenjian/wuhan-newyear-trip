import type { BuiltInTripGuide } from '../types/trip';

interface HeroBannerProps {
  trip: BuiltInTripGuide;
}

export function HeroBanner({ trip }: HeroBannerProps) {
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
          <p className="hero-kicker">{trip.heroKicker}</p>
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
