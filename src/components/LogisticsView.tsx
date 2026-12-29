import { useState } from 'react';
import type { BudgetTier, BuiltInTripGuide } from '../types/trip';

interface LogisticsViewProps {
  trip: BuiltInTripGuide;
}

function formatCurrency(value: number): string {
  return `¥${value.toLocaleString('zh-CN')}`;
}

export function LogisticsView({ trip }: LogisticsViewProps) {
  const [tier, setTier] = useState<BudgetTier>('comfort');

  const travelerCount = trip.travelerCount ?? 2;
  const totalMin = trip.budgetItems.reduce((sum, item) => sum + item[tier][0], 0);
  const totalMax = trip.budgetItems.reduce((sum, item) => sum + item[tier][1], 0);

  return (
    <section className="view-panel logistics-stack" aria-labelledby="logistics-heading">
      {/* 1. Self-Drive / Transit Routes */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 id="logistics-heading" className="section-title">
            {trip.transportSectionTitle ?? `${trip.origin} ⇄ ${trip.destination} 交通与高速`}
          </h2>
          <span className="section-meta">
            {trip.transportSectionMeta ?? '高德实测距离、时长与过路费'}
          </span>
        </div>

        <div className="logistics-grid">
          {trip.trainSegments.map((seg) => (
            <article key={seg.id} className="info-card">
              <div className="info-card-head">
                <span className="tag-direction">{seg.direction}</span>
                <span className="info-card-date">{seg.dateLabel}</span>
              </div>
              <h3 className="info-card-title">{seg.route}</h3>
              <dl className="info-kv-list">
                <div className="info-kv">
                  <dt>{seg.windowLabel ?? '发到时刻'}</dt>
                  <dd>{seg.recommendedWindow}</dd>
                </div>
                <div className="info-kv">
                  <dt>{seg.durationLabel ?? '时长 / 窗口'}</dt>
                  <dd>{seg.duration}</dd>
                </div>
                <div className="info-kv">
                  <dt>{seg.priceLabel ?? '费用参考'}</dt>
                  <dd>{seg.priceRef}</dd>
                </div>
              </dl>
              {seg.candidates && seg.candidates.length > 0 && (
                <div className="train-candidates" aria-label={`${seg.direction}行程节点`}>
                  {seg.candidates.map((train) => (
                    <div key={train.code} className="train-candidate-row">
                      <div className="train-candidate-left">
                        <span className="train-code-badge">{train.code}</span>
                        <span className="train-times">
                          {train.departTime} {train.departStation} → {train.arriveTime}{' '}
                          {train.arriveStation}
                        </span>
                      </div>
                      <div className="train-meta">
                        <span>{train.duration}</span>
                        <strong className="train-price">{train.priceRef}</strong>
                        {train.tag && <span className="tag-category">{train.tag}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="info-card-desc">{seg.tip}</p>
              {seg.navUrl && (
                <div className="info-card-nav">
                  <a
                    className="amap-nav-link"
                    href={seg.navUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    高德一键导航 ↗
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="station-grid">
          {trip.stationComparisons.map((station, idx) => (
            <article key={station.id} className="station-card">
              <div className="info-card-head">
                <h3 className="station-name">{station.station}</h3>
                <span className={idx === 0 ? 'tag-primary' : 'tag-district'}>
                  {station.badge}
                </span>
              </div>
              <p className="station-metro">{station.metro}</p>
              <p className="info-card-desc">{station.pros}</p>
              <p className="station-best-for">适合：{station.bestFor}</p>
            </article>
          ))}
        </div>
      </div>

      {/* 2. Official Weather & Packing Overview */}
      {trip.itinerary.some((day) => day.weather) && (
        <div className="logistics-block">
          <div className="section-header">
            <h2 className="section-title">元旦 3 天官方天气与穿衣准备</h2>
            {trip.weatherUpdatedAt && <span className="section-meta">{trip.weatherUpdatedAt}</span>}
          </div>

          {trip.weatherSummary && <p className="weather-overview-note">{trip.weatherSummary}</p>}

          <div className="weather-grid">
            {trip.itinerary.map((day) => {
              if (!day.weather) return null;
              return (
                <article key={day.day} className={`weather-card is-${day.weather.severity}`}>
                  <div className="weather-card-head">
                    <span className="weather-card-date">{day.weather.dateLabel}</span>
                    <span className={`weather-pill is-${day.weather.severity}`}>
                      {day.weather.condition}
                    </span>
                  </div>
                  <p className="weather-card-temp">{day.weather.tempRange}</p>
                  <p className="weather-card-precip">{day.weather.precipNote}</p>
                  <p className="weather-card-outfit">
                    <strong>穿衣：</strong>
                    {day.weather.outfit}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Hotel & Parking */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 className="section-title">江景套房与停车攻略</h2>
          <span className="section-meta">连住 2 晚不换房 · 高德实测车库位置</span>
        </div>

        <div className="logistics-grid">
          {trip.hotelAreas.map((hotel, idx) => (
            <article key={hotel.id} className="info-card">
              <div className="info-card-head">
                <h3 className="info-card-title">{hotel.area}</h3>
                <span className={idx === 0 ? 'tag-primary' : 'tag-district'}>
                  {hotel.tag}
                </span>
              </div>
              <p className="station-metro">{hotel.transport}</p>
              <p className="hotel-price">{hotel.priceRef}</p>
              <p className="info-card-desc">{hotel.why}</p>
            </article>
          ))}
        </div>
      </div>

      {/* 4. Budget Estimator */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 className="section-title">{trip.travelers}预算参考</h2>
          <div className="budget-toggle" role="group" aria-label="选择预算档位">
            <button
              id="budget-tier-comfort"
              type="button"
              className="budget-toggle-btn"
              aria-pressed={tier === 'comfort'}
              onClick={() => setTier('comfort')}
            >
              舒适出行
            </button>
            <button
              id="budget-tier-upscale"
              type="button"
              className="budget-toggle-btn"
              aria-pressed={tier === 'upscale'}
              onClick={() => setTier('upscale')}
            >
              品质轻奢
            </button>
          </div>
        </div>

        <div className="budget-panel">
          <ul className="budget-list">
            {trip.budgetItems.map((item) => (
              <li key={item.id} className="budget-row">
                <div className="budget-row-info">
                  <span className="budget-row-label">{item.label}</span>
                  <span className="budget-row-note">{item.note}</span>
                </div>
                <span className="budget-row-amount">
                  {item[tier][0] === item[tier][1]
                    ? formatCurrency(item[tier][0])
                    : `${formatCurrency(item[tier][0])} – ${formatCurrency(item[tier][1])}`}
                </span>
              </li>
            ))}
          </ul>

          <div className="budget-total-row">
            <div>
              <span className="budget-total-label">
                {trip.totalBudgetLabel ?? `${trip.travelers}总计估算`}
              </span>
              <span className="budget-total-sub">
                人均约 {formatCurrency(Math.round(totalMin / travelerCount))} –{' '}
                {formatCurrency(Math.round(totalMax / travelerCount))}
              </span>
            </div>
            <span id="budget-total-amount" className="budget-total-amount">
              {formatCurrency(totalMin)} – {formatCurrency(totalMax)}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Practical & Closure Alerts */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 className="section-title">闭园避雷与自驾贴士</h2>
          <span className="section-meta">出发前重点核对这 {trip.practicalTips.length} 条</span>
        </div>

        <div className="tips-list">
          {trip.practicalTips.map((tip) => (
            <article key={tip.id} className={`tip-card${tip.urgent ? ' is-urgent' : ''}`}>
              <div className="tip-card-head">
                <span className={tip.urgent ? 'tag-booking' : 'tag-category'}>{tip.tag}</span>
                <h3 className="tip-card-title">{tip.title}</h3>
              </div>
              <p className="tip-card-detail">{tip.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
