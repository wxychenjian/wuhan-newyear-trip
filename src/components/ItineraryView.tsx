import { useState } from 'react';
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
        <p className="day-summary-desc">{currentDay.description}</p>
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
              <p className="timeline-transport">交通：{item.transport}</p>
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
