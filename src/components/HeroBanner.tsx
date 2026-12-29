export function HeroBanner() {
  return (
    <section className="hero-card" aria-label="行程封面">
      <img
        src="/images/wuhan-hero.jpg"
        alt="武汉黄鹤楼与长江大桥冬日晨景"
        className="hero-image"
        loading="eager"
      />
      <div className="hero-scrim">
        <p className="hero-kicker">2027 年 1 月 1 日 – 1 月 3 日</p>
        <h1 className="hero-title">武汉元旦游</h1>
        <p className="hero-subtitle">
          初始三日行程、过早美食与行前清单骨架，后续可按具体同行人与偏好持续定制。
        </p>
      </div>
    </section>
  );
}
