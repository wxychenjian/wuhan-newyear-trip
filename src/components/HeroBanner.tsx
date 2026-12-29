import { TRIP_OVERVIEW } from '../data/tripData';

export function HeroBanner() {
  return (
    <section className="hero-section" aria-label="行程概览">
      <div className="hero-card">
        <img
          src="/images/wuhan-hero.jpg"
          alt="武汉黄鹤楼与长江大桥冬日晨景"
          className="hero-image"
          loading="eager"
        />
        <div className="hero-scrim">
          <p className="hero-kicker">2027 年 1 月 1 日（周五）– 1 月 3 日（周日） · 夫妻双人 3 天 2 晚</p>
          <h1 className="hero-title">合肥出发 · 武汉元旦游</h1>
          <p className="hero-subtitle">
            1 号上午高铁直达汉口，3 号傍晚轻松返肥；不赶早、少折返，兼顾老巷过早、长江日落与东湖冬日。
          </p>
        </div>
      </div>

      <dl className="overview-strip">
        {TRIP_OVERVIEW.map((item) => (
          <div key={item.id} className="overview-item">
            <dt className="overview-label">{item.label}</dt>
            <dd className="overview-value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
