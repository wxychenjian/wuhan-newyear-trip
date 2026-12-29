import { useState } from 'react';
import { ITINERARY_DAYS } from '../data/tripData';

export function ItineraryView() {
  const [selectedDay, setSelectedDay] = useState<number>(ITINERARY_DAYS[0].day);
  const currentDay =
    ITINERARY_DAYS.find((item) => item.day === selectedDay) ?? ITINERARY_DAYS[0];

  return (
    <section className="view-panel" aria-labelledby="itinerary-heading">
      <div className="section-header">
        <h2 id="itinerary-heading" className="section-title">
          三日详细行程
        </h2>
        <span className="section-meta">夫妻慢节奏 · 动线顺路不折返</span>
      </div>

      <div className="day-tabs" role="group" aria-label="选择日期">
        {ITINERARY_DAYS.map((day) => {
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
