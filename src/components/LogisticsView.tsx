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

  const totalMin = trip.budgetItems.reduce((sum, item) => sum + item[tier][0], 0);
  const totalMax = trip.budgetItems.reduce((sum, item) => sum + item[tier][1], 0);

  return (
    <section className="view-panel logistics-stack" aria-labelledby="logistics-heading">
      {/* 1. Train & Stations */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 id="logistics-heading" className="section-title">
            {trip.origin} ⇄ {trip.destination} 高铁与选站建议
          </h2>
          <span className="section-meta">具体班次与余票以 12306 实时为准</span>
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
                  <dt>建议发车</dt>
                  <dd>{seg.recommendedWindow}</dd>
                </div>
                <div className="info-kv">
                  <dt>参考时长</dt>
                  <dd>{seg.duration}</dd>
                </div>
                <div className="info-kv">
                  <dt>参考票价</dt>
                  <dd>{seg.priceRef}</dd>
                </div>
              </dl>
              <p className="info-card-desc">{seg.tip}</p>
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

      {/* 2. Hotel Recommendations */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 className="section-title">住宿区域推荐</h2>
          <span className="section-meta">强烈建议连住 2 晚不搬行李</span>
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

      {/* 3. Budget Estimator */}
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
                  {formatCurrency(item[tier][0])} – {formatCurrency(item[tier][1])}
                </span>
              </li>
            ))}
          </ul>

          <div className="budget-total-row">
            <div>
              <span className="budget-total-label">双人总计估算</span>
              <span className="budget-total-sub">
                人均约 {formatCurrency(Math.round(totalMin / 2))} –{' '}
                {formatCurrency(Math.round(totalMax / 2))}
              </span>
            </div>
            <span id="budget-total-amount" className="budget-total-amount">
              {formatCurrency(totalMin)} – {formatCurrency(totalMax)}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Practical & Booking Tips */}
      <div className="logistics-block">
        <div className="section-header">
          <h2 className="section-title">必预约与避坑贴士</h2>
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
