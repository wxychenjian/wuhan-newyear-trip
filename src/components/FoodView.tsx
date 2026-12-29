import { useState } from 'react';
import { FOOD_CATEGORIES, FOOD_SPOTS } from '../data/tripData';
import type { FoodCategory } from '../types/trip';

const CATEGORY_IDS: Record<FoodCategory, string> = {
  全部: 'all',
  过早: 'breakfast',
  湖北正餐: 'meal',
  夜宵小吃: 'snack',
  伴手礼: 'souvenir',
};

export function FoodView() {
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('全部');

  const visibleSpots =
    selectedCategory === '全部'
      ? FOOD_SPOTS
      : FOOD_SPOTS.filter((spot) => spot.category === selectedCategory);

  return (
    <section className="view-panel" aria-labelledby="food-heading">
      <div className="section-header">
        <h2 id="food-heading" className="section-title">
          过早、湖北菜与伴手礼
        </h2>
        <span className="section-meta">共 {visibleSpots.length} 项精选</span>
      </div>

      <p className="food-tip-banner">
        <strong>双人干饭攻略：</strong>
        武汉过早碳水很扎实，山海关路与粮道街推荐「一人一份分食、每摊只点招牌」，配上蛋酒或热豆浆，一个早上轻松打卡 3–4 种地道口味。
      </p>

      <div className="filter-row" role="group" aria-label="按分类筛选美食">
        {FOOD_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              id={`food-filter-${CATEGORY_IDS[category]}`}
              type="button"
              className="filter-chip"
              aria-pressed={isActive}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="food-grid">
        {visibleSpots.map((spot) => (
          <article key={spot.id} className="food-card">
            <div className="food-card-top">
              <h3 className="food-card-title">{spot.name}</h3>
              <span className="tag-category">{spot.category}</span>
            </div>
            <div className="food-card-meta">
              <span className="food-card-area">{spot.neighborhood}</span>
              <span className="food-card-time">{spot.bestTime}</span>
            </div>
            <p className="food-card-price">双人参考：{spot.priceForTwo}</p>
            <p className="food-card-desc">{spot.tip}</p>
            <p className="food-order-tip">
              <strong>点单建议：</strong>
              {spot.orderTip}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
