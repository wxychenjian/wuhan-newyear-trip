import type { AppViewMode, TabId } from '../types/trip';

interface TopHeaderProps {
  viewMode: AppViewMode;
  activeTripTitle: string;
  isCustomTrip: boolean;
  activeTab: TabId;
  onToggleHub: () => void;
  onSelectTab: (tab: TabId) => void;
  onOpenPoster?: () => void;
}

const BUILTIN_NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'itinerary', label: '行程' },
  { id: 'logistics', label: '交通住宿' },
  { id: 'food', label: '美食' },
  { id: 'checklist', label: '清单' },
];

export function TopHeader({
  viewMode,
  activeTripTitle,
  isCustomTrip,
  activeTab,
  onToggleHub,
  onSelectTab,
  onOpenPoster,
}: TopHeaderProps) {
  return (
    <header className="top-header">
      <div className="container top-header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            旅
          </span>
          <span className="brand-title">我们的旅途</span>
          <button
            id="trip-hub-toggle-btn"
            type="button"
            className={`trip-switcher-btn${viewMode === 'hub' ? ' is-open' : ''}`}
            aria-expanded={viewMode === 'hub'}
            onClick={onToggleHub}
          >
            {viewMode === 'hub' ? '返回当前行程' : `${activeTripTitle} ▾`}
          </button>
        </div>

        {viewMode === 'trip' && !isCustomTrip && (
          <div className="header-actions">
            <nav className="desktop-nav" aria-label="主导航">
              {BUILTIN_NAV_ITEMS.map((item) => {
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
            {onOpenPoster && (
              <button
                id="header-poster-btn"
                type="button"
                className="header-poster-btn"
                onClick={onOpenPoster}
              >
                长海报
              </button>
            )}
          </div>
        )}

        {viewMode === 'trip' && isCustomTrip && (
          <span className="brand-date">自定义旅途</span>
        )}
      </div>
    </header>
  );
}
