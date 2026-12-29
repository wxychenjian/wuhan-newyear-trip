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
          每日行程草案
        </h2>
        <span className="section-meta">点击切换查看 3 天参考动线</span>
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
              <span className="day-tab-date">{day.date}</span>
            </button>
          );
        })}
      </div>

      <div className="day-summary">
        <h3 className="day-summary-title">
          {currentDay.date} · {currentDay.theme}
        </h3>
        <p className="day-summary-desc">{currentDay.description}</p>
      </div>

      <ol className="timeline">
        {currentDay.items.map((item) => (
          <li key={item.id} className="timeline-item">
            <div className="timeline-time-col">
              <span className="timeline-time">{item.time}</span>
            </div>
            <article className="timeline-card">
              <div className="timeline-card-head">
                <h4 className="timeline-card-title">{item.title}</h4>
                <span className="tag-district">{item.district}</span>
              </div>
              <p className="timeline-card-tip">{item.tip}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
