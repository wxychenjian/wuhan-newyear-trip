import { useState } from 'react';
import { FOOD_CATEGORIES } from '../data/trips';
import type { BuiltInTripGuide, FoodCategory } from '../types/trip';

interface FoodViewProps {
  trip: BuiltInTripGuide;
}

const CATEGORY_IDS: Record<FoodCategory, string> = {
  全部: 'all',
  早餐饮品: 'breakfast',
  地道正餐: 'meal',
  街头夜宵: 'snack',
  伴手礼: 'souvenir',
};

export function FoodView({ trip }: FoodViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('全部');

  const visibleSpots =
    selectedCategory === '全部'
      ? trip.foodSpots
      : trip.foodSpots.filter((spot) => spot.category === selectedCategory);

  return (
    <section className="view-panel" aria-labelledby="food-heading">
      <div className="section-header">
        <h2 id="food-heading" className="section-title">
          {trip.destination}美食与伴手礼
        </h2>
        <span className="section-meta">共 {visibleSpots.length} 项精选</span>
      </div>

      <p className="food-tip-banner">
        <strong>饮食提示：</strong>
        {trip.foodTipBanner}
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
