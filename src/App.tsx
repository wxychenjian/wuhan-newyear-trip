import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChecklistView } from './components/ChecklistView';
import { FoodView } from './components/FoodView';
import { HeroBanner } from './components/HeroBanner';
import { ItineraryView } from './components/ItineraryView';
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
          {activeTab === 'food' && <FoodView />}
          {activeTab === 'checklist' && <ChecklistView />}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          武汉元旦游 · 初始项目骨架（Vite + React + TypeScript），具体行程与景点可随时扩展。
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
