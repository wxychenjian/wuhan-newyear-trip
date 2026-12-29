import type { TabId } from '../types/trip';

interface TopHeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'itinerary', label: '行程' },
  { id: 'logistics', label: '交通住宿' },
  { id: 'food', label: '美食' },
  { id: 'checklist', label: '清单' },
];

export function TopHeader({ activeTab, onSelectTab }: TopHeaderProps) {
  return (
    <header className="top-header">
      <div className="container top-header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            汉
          </span>
          <span className="brand-title">武汉元旦游</span>
          <span className="brand-date">2027 · 合肥出发</span>
        </div>

        <nav className="desktop-nav" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`desktop-tab-${item.id}`}
                type="button"
                className="desktop-nav-btn"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
