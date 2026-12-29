import { useState } from 'react';
import { buildAmapNavUrl } from '../lib/amap';
import type { ItineraryDay } from '../types/trip';

interface ItineraryViewProps {
  days: ItineraryDay[];
}

export function ItineraryView({ days }: ItineraryViewProps) {
  const [selectedDay, setSelectedDay] = useState<number>(days[0]?.day ?? 1);
  const currentDay = days.find((item) => item.day === selectedDay) ?? days[0];

  if (!currentDay) {
    return null;
  }

  return (
    <section className="view-panel" aria-labelledby="itinerary-heading">
      <div className="section-header">
        <h2 id="itinerary-heading" className="section-title">
          {days.length} 日详细行程
        </h2>
        <span className="section-meta">夫妻慢节奏 · 动线顺路不折返</span>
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

      <div className="day-summary">
        <div className="day-summary-head">
          <h3 className="day-summary-title">
            {currentDay.date} {currentDay.weekday} · {currentDay.theme}
          </h3>
          <span className="tag-pace">{currentDay.pace}</span>
        </div>
        <p className="day-summary-route">{currentDay.areaRoute}</p>
        {currentDay.dailyRouteTotal && (
          <p className="day-summary-commute">{currentDay.dailyRouteTotal}</p>
        )}
        <p className="day-summary-desc">{currentDay.description}</p>

        {currentDay.weather && (
          <div
            className={`weather-banner is-${currentDay.weather.severity}`}
            role="region"
            aria-label={`${currentDay.date}天气与穿衣建议`}
          >
            <div className="weather-banner-head">
              <div className="weather-banner-main">
                <span className={`weather-pill is-${currentDay.weather.severity}`}>
                  {currentDay.weather.condition}
                </span>
                <strong className="weather-banner-temp">{currentDay.weather.tempRange}</strong>
              </div>
              <span className="weather-banner-meta">
                {currentDay.weather.wind} · {currentDay.weather.sunTimes}
              </span>
            </div>
            <p className="weather-banner-precip">{currentDay.weather.precipNote}</p>
            <p className="weather-banner-line">
              <strong>行程策略：</strong>
              {currentDay.weather.strategy}
            </p>
            <p className="weather-banner-line">
              <strong>穿衣准备：</strong>
              {currentDay.weather.outfit}
            </p>
          </div>
        )}
      </div>

      <ol className="timeline">
        {currentDay.items.map((item) => (
          <li key={item.id} className="timeline-item">
            <div className="timeline-time-col">
              <span className="timeline-time">{item.time}</span>
              <span className="timeline-duration">{item.duration}</span>
            </div>
            <article className="timeline-card">
              <div className="timeline-card-head">
                <h4 className="timeline-card-title">{item.title}</h4>
                <div className="timeline-meta-row">
                  {item.bookingRequired && <span className="tag-booking">必预约</span>}
                  <span className="tag-district">{item.district}</span>
                  <span className="tag-cost">{item.cost}</span>
                </div>
              </div>
              {item.routeLeg ? (
                <div className="route-leg-box">
                  <div className="route-leg-head">
                    <div className="route-leg-primary-row">
                      <span className="tag-amap">高德算路</span>
                      <span className="route-leg-primary">{item.routeLeg.recommendedLabel}</span>
                    </div>
                    <a
                      className="amap-nav-link"
                      href={buildAmapNavUrl(item.routeLeg)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      高德一键导航 ↗
                    </a>
                  </div>
                  {item.routeLeg.alternativeLabel && (
                    <p className="route-leg-sub">备选：{item.routeLeg.alternativeLabel}</p>
                  )}
                  {item.routeLeg.reason && (
                    <p className="route-leg-sub">建议：{item.routeLeg.reason}</p>
                  )}
                </div>
              ) : (
                <p className="timeline-transport">交通：{item.transport}</p>
              )}
              <p className="timeline-card-tip">{item.tip}</p>
              {item.coupleNote && (
                <p className="timeline-couple-note">
                  <strong>双人贴士：</strong>
                  {item.coupleNote}
                </p>
              )}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
