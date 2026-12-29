import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChecklistView } from './components/ChecklistView';
import { FoodView } from './components/FoodView';
import { HeroBanner } from './components/HeroBanner';
import { ItineraryView } from './components/ItineraryView';
import { LogisticsView } from './components/LogisticsView';
import { TopHeader } from './components/TopHeader';
import type { TabId } from './types/trip';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('itinerary');

  return (
    <div className="app-shell">
      <TopHeader activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="main-content">
        <div className="container">
          <HeroBanner />
          {activeTab === 'itinerary' && <ItineraryView />}
          {activeTab === 'logistics' && <LogisticsView />}
          {activeTab === 'food' && <FoodView />}
          {activeTab === 'checklist' && <ChecklistView />}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          合肥南 ⇄ 武汉 · 2027 元旦夫妻 3 天 2 晚攻略（具体车次、票价与开放时间请以 12306 及各景区官方公告为准）。
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
