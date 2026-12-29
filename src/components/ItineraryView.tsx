import { useState } from 'react';
import { buildAmapNavUrl } from '../lib/amap';
import type { BuiltInTripGuide, RouteLeg } from '../types/trip';

interface ItineraryViewProps {
  trip: BuiltInTripGuide;
}

const STATUS_CLASS: Record<string, string> = {
  booked: 'is-booked',
  free: 'is-free',
  paid: 'is-paid',
  drive: 'is-drive',
};

function shortTransitText(routeLeg: RouteLeg): string {
  const firstPart = routeLeg.recommendedLabel.split('·')[0]?.trim() || routeLeg.recommendedLabel;
  const secondPart = routeLeg.recommendedLabel.split('·')[1]?.trim();
  if (secondPart && secondPart.length <= 16) {
    return `${firstPart} · ${secondPart}`;
  }
  return firstPart;
}

export function ItineraryView({ trip }: ItineraryViewProps) {
  const days = trip.itinerary;
  const [selectedDay, setSelectedDay] = useState<number>(days[0]?.day ?? 1);
  const currentDay = days.find((item) => item.day === selectedDay) ?? days[0];

  if (!currentDay) {
    return null;
  }

  const noteLabel = trip.noteLabel ?? '带爸妈贴士：';

  return (
    <section className="view-panel" aria-labelledby="itinerary-heading">
      <div className="section-header">
        <h2 id="itinerary-heading" className="section-title">
          {days.length} 日图文行程
        </h2>
        <span className="section-meta">{trip.itineraryMeta ?? '全家慢节奏 · 看图轻松逛'}</span>
      </div>

      <div className="day-tabs" role="group" aria-label="选择日期">
        {days.map((day) => {
          const isSelected = day.day === currentDay.day;
          return (
            <button
              key={day.day}
              id={`day-btn-${day.day}`}
              type="button"
              className="day-tab"
              aria-pressed={isSelected}
              onClick={() => setSelectedDay(day.day)}
            >
              <span className="day-tab-label">{day.label}</span>
              <span className="day-tab-date">
                {day.date} {day.weekday}
              </span>
              {day.weather && (
                <span className={`day-tab-weather is-${day.weather.severity}`}>
                  {day.weather.tempRange} {day.weather.condition}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="day-summary is-visual">
        <div className="day-summary-head">
          <h3 className="day-summary-title">
            {currentDay.date} {currentDay.weekday} · {currentDay.theme}
          </h3>
          <span className="tag-pace">{currentDay.pace}</span>
        </div>

        {currentDay.routeNodes && currentDay.routeNodes.length > 0 && (
          <div className="route-ribbon" aria-label={`${currentDay.date}路线动线图`}>
            {currentDay.routeNodes.map((node, idx) => (
              <div key={`${node.label}-${idx}`} className="route-ribbon-step">
                <div className="route-node">
                  <span className="route-node-icon" aria-hidden="true">
                    {node.icon}
                  </span>
                  <span className="route-node-label">{node.label}</span>
                </div>
                {node.transitNote && idx < currentDay.routeNodes!.length - 1 && (
                  <span className="route-node-arrow" aria-hidden="true">
                    <span className="route-node-transit">{node.transitNote}</span>
                    <span className="route-node-line">→</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {currentDay.weather && (
          <div
            className={`weather-strip is-${currentDay.weather.severity}`}
            role="region"
            aria-label={`${currentDay.date}天气与穿衣`}
          >
            <span className={`weather-pill is-${currentDay.weather.severity}`}>
              {currentDay.weather.condition}
            </span>
            <strong className="weather-strip-temp">{currentDay.weather.tempRange}</strong>
            <span className="weather-strip-wind">{currentDay.weather.wind}</span>
            <span className="weather-strip-outfit">🧥 {currentDay.weather.outfit}</span>
          </div>
        )}

        {currentDay.dailyRouteTotal && (
          <p className="day-summary-commute">{currentDay.dailyRouteTotal}</p>
        )}
      </div>

      <div className="story-grid">
        {currentDay.items.map((item) => {
          const statusClass = item.statusTone ? STATUS_CLASS[item.statusTone] : '';
          return (
            <article key={item.id} className="story-card">
              {item.image && (
                <div className="story-media">
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    className="story-media-img"
                    loading="lazy"
                  />
                  <div className="story-overlay-top">
                    <span className="story-time-pill">
                      {item.time} · {item.duration}
                    </span>
                    {item.statusBadge ? (
                      <span className={`story-status-pill ${statusClass}`}>{item.statusBadge}</span>
                    ) : (
                      item.bookingRequired && (
                        <span className="story-status-pill is-booked">已预约</span>
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="story-body">
                {!item.image && (
                  <div className="story-meta-fallback">
                    <span className="timeline-time">
                      {item.time} · {item.duration}
                    </span>
                    <span className="tag-cost">{item.cost}</span>
                  </div>
                )}

                <h4 className="story-title">{item.title}</h4>

                {item.highlight && <p className="story-highlight">{item.highlight}</p>}

                {item.visualTags && item.visualTags.length > 0 && (
                  <div className="visual-tags">
                    {item.visualTags.map((tag) => (
                      <span key={tag} className="visual-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="story-footer-row">
                  {item.routeLeg ? (
                    <>
                      <span className="story-transit-brief">
                        <span className="tag-amap">高德</span>
                        <span>{shortTransitText(item.routeLeg)}</span>
                      </span>
                      <a
                        className="amap-nav-link"
                        href={buildAmapNavUrl(item.routeLeg)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        高德导航 ↗
                      </a>
                    </>
                  ) : (
                    <>
                      <span className="story-transit-brief">
                        <span className="tag-district">{item.district}</span>
                        <span>{item.transport}</span>
                      </span>
                      <span className="tag-cost">{item.cost}</span>
                    </>
                  )}
                </div>

                <details className="card-more">
                  <summary className="card-more-summary">展开贴士与备选路线</summary>
                  <div className="card-more-body">
                    <p className="card-more-cost">
                      <strong>费用参考：</strong>
                      {item.cost}
                    </p>
                    <p className="card-more-text">{item.tip}</p>
                    {item.routeLeg?.alternativeLabel && (
                      <p className="card-more-alt">
                        <strong>备选路线：</strong>
                        {item.routeLeg.alternativeLabel}
                      </p>
                    )}
                    {item.coupleNote && (
                      <p className="timeline-couple-note">
                        <strong>{noteLabel}</strong>
                        {item.coupleNote}
                      </p>
                    )}
                  </div>
                </details>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
