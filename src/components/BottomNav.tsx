import type { TabId } from '../types/trip';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="移动端底部导航">
      <button
        id="mobile-tab-itinerary"
        type="button"
        className="bottom-nav-btn"
        aria-current={activeTab === 'itinerary' ? 'page' : undefined}
        onClick={() => onSelectTab('itinerary')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M8 2v4M16 2v4M3 10h18" />
        </svg>
        <span>行程</span>
      </button>

      <button
        id="mobile-tab-logistics"
        type="button"
        className="bottom-nav-btn"
        aria-current={activeTab === 'logistics' ? 'page' : undefined}
        onClick={() => onSelectTab('logistics')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="5" y="3" width="14" height="14" rx="3" />
          <path d="M5 11h14M9 17l-2 4M15 17l2 4" />
          <circle cx="9" cy="14" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="14" r="1" fill="currentColor" stroke="none" />
        </svg>
        <span>交通</span>
      </button>

      <button
        id="mobile-tab-food"
        type="button"
        className="bottom-nav-btn"
        aria-current={activeTab === 'food' ? 'page' : undefined}
        onClick={() => onSelectTab('food')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 11h16a8 8 0 0 1-16 0Z" />
          <path d="M8 7c0-1.5 1-2.5 1-4M12 7c0-1.5 1-2.5 1-4M16 7c0-1.5 1-2.5 1-4M6 20h12" />
        </svg>
        <span>美食</span>
      </button>

      <button
        id="mobile-tab-checklist"
        type="button"
        className="bottom-nav-btn"
        aria-current={activeTab === 'checklist' ? 'page' : undefined}
        onClick={() => onSelectTab('checklist')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="m8.5 12.2 2.4 2.4 4.6-5.2" />
        </svg>
        <span>清单</span>
      </button>
    </nav>
  );
}
