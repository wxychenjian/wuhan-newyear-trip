import { useState } from 'react';
import { FOOD_CATEGORIES, FOOD_SPOTS } from '../data/tripData';
import type { FoodCategory } from '../types/trip';

const CATEGORY_IDS: Record<FoodCategory, string> = {
  全部: 'all',
  过早: 'breakfast',
  正餐: 'meal',
  小吃夜市: 'snack',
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
          过早与地道美食
        </h2>
        <span className="section-meta">共 {visibleSpots.length} 项推荐</span>
      </div>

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
            <p className="food-card-area">{spot.neighborhood}</p>
            <p className="food-card-desc">{spot.tip}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
