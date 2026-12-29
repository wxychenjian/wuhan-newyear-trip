import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { BottomNav } from './components/BottomNav';
import { ChecklistView } from './components/ChecklistView';
import { CustomTripView } from './components/CustomTripView';
import { FoodView } from './components/FoodView';
import { HeroBanner } from './components/HeroBanner';
import { ItineraryView } from './components/ItineraryView';
import { LogisticsView } from './components/LogisticsView';
import { PosterModal } from './components/PosterModal';
import { TopHeader } from './components/TopHeader';
import { TripsHubView } from './components/TripsHubView';
import { BUILT_IN_TRIPS } from './data/trips';
import {
  OperationType,
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedPreview,
  signInWithGoogle,
} from './lib/firebase';
import type { AppViewMode, CustomTrip, TabId } from './types/trip';

export function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('trip');
  const [activeTripId, setActiveTripId] = useState<string>(BUILT_IN_TRIPS[0].id);
  const [activeTab, setActiveTab] = useState<TabId>('itinerary');
  const [isPosterOpen, setIsPosterOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [customTrips, setCustomTrips] = useState<CustomTrip[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showStandaloneLink, setShowStandaloneLink] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState(() => getStandaloneUrl());

  useEffect(() => {
    let unsubTrips: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      if (unsubTrips) {
        unsubTrips();
        unsubTrips = null;
      }
      setUser(nextUser);
      setAuthError(null);
      setShowStandaloneLink(false);

      if (!nextUser) {
        setCustomTrips([]);
        return;
      }

      const tripsQuery = query(collection(db, 'trips'), where('ownerId', '==', nextUser.uid));
      unsubTrips = onSnapshot(
        tripsQuery,
        (snapshot) => {
          const loaded: CustomTrip[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            if (typeof data.title === 'string' && typeof data.destination === 'string') {
              loaded.push({
                id: docSnap.id,
                ownerId: String(data.ownerId ?? nextUser.uid),
                title: data.title,
                destination: data.destination,
                origin: typeof data.origin === 'string' ? data.origin : '',
                dateRange: typeof data.dateRange === 'string' ? data.dateRange : '',
                travelers: typeof data.travelers === 'string' ? data.travelers : '',
                summary: typeof data.summary === 'string' ? data.summary : '',
              });
            }
          });
          loaded.sort((a, b) => b.id.localeCompare(a.id));
          setCustomTrips(loaded);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'trips');
          } catch {
            // Logged above.
          }
        },
      );
    });

    return () => {
      if (unsubTrips) unsubTrips();
      unsubAuth();
    };
  }, []);

  async function handleRequestSignIn(): Promise<User | null> {
    if (auth.currentUser) {
      return auth.currentUser;
    }
    setAuthError(null);
    setShowStandaloneLink(false);

    const result = await signInWithGoogle();
    if (!result.user) {
      if (result.errorMessage) {
        setAuthError(result.errorMessage);
      }
      if (result.showStandaloneLink || isEmbeddedPreview()) {
        setShowStandaloneLink(true);
        setStandaloneUrl(result.standaloneUrl || getStandaloneUrl());
      }
      return null;
    }
    return result.user;
  }

  async function handleSignOut(): Promise<void> {
    setAuthError(null);
    setShowStandaloneLink(false);
    await signOut(auth);
  }

  const activeBuiltIn = BUILT_IN_TRIPS.find((t) => t.id === activeTripId);
  const activeCustom = customTrips.find((t) => t.id === activeTripId);
  const fallbackBuiltIn = activeBuiltIn ?? BUILT_IN_TRIPS[0];
  const isCustomActive = !activeBuiltIn && Boolean(activeCustom);
  const activeShortTitle = isCustomActive && activeCustom ? activeCustom.destination : fallbackBuiltIn.shortTitle;

  function handleSelectTrip(tripId: string) {
    setActiveTripId(tripId);
    setActiveTab('itinerary');
    setViewMode('trip');
  }

  return (
    <div className="app-shell">
      <TopHeader
        viewMode={viewMode}
        activeTripTitle={activeShortTitle}
        isCustomTrip={isCustomActive}
        activeTab={activeTab}
        onToggleHub={() => setViewMode((prev) => (prev === 'hub' ? 'trip' : 'hub'))}
        onSelectTab={setActiveTab}
        onOpenPoster={
          viewMode === 'trip' && !isCustomActive && fallbackBuiltIn.posterImage
            ? () => setIsPosterOpen(true)
            : undefined
        }
      />

      <main className={`main-content${viewMode === 'trip' && !isCustomActive ? '' : ' is-no-bottom-nav'}`}>
        <div className="container">
          {viewMode === 'hub' ? (
            <TripsHubView
              activeTripId={activeTripId}
              customTrips={customTrips}
              user={user}
              onRequestSignIn={handleRequestSignIn}
              authError={authError}
              showStandaloneLink={showStandaloneLink}
              standaloneUrl={standaloneUrl}
              onSelectTrip={handleSelectTrip}
            />
          ) : isCustomActive && activeCustom ? (
            <CustomTripView
              key={activeCustom.id}
              trip={activeCustom}
              user={user}
              onRequestSignIn={handleRequestSignIn}
              onSignOut={handleSignOut}
              authError={authError}
              showStandaloneLink={showStandaloneLink}
              standaloneUrl={standaloneUrl}
            />
          ) : (
            <>
              <HeroBanner
                trip={fallbackBuiltIn}
                onOpenPoster={
                  fallbackBuiltIn.posterImage ? () => setIsPosterOpen(true) : undefined
                }
              />
              {activeTab === 'itinerary' && (
                <ItineraryView key={fallbackBuiltIn.id} trip={fallbackBuiltIn} />
              )}
              {activeTab === 'logistics' && <LogisticsView trip={fallbackBuiltIn} />}
              {activeTab === 'food' && <FoodView key={fallbackBuiltIn.id} trip={fallbackBuiltIn} />}
              {activeTab === 'checklist' && (
                <ChecklistView
                  key={fallbackBuiltIn.id}
                  tripId={fallbackBuiltIn.id}
                  defaultItems={fallbackBuiltIn.defaultChecklist}
                  user={user}
                  onRequestSignIn={handleRequestSignIn}
                  onSignOut={handleSignOut}
                  authError={authError}
                  showStandaloneLink={showStandaloneLink}
                  standaloneUrl={standaloneUrl}
                />
              )}
            </>
          )}
        </div>
      </main>

      <footer className={`site-footer${viewMode === 'trip' && !isCustomActive ? '' : ' is-no-bottom-nav'}`}>
        <div className="container">
          {viewMode === 'hub'
            ? '我们的旅途 · 家庭与双人旅行攻略手账，记录每一趟出发。'
            : isCustomActive && activeCustom
              ? `${activeCustom.title} · 我们的旅途手账。`
              : fallbackBuiltIn.footerNote}
        </div>
      </footer>

      {viewMode === 'trip' && !isCustomActive && (
        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      )}

      {fallbackBuiltIn.posterImage && (
        <PosterModal
          isOpen={isPosterOpen}
          imageSrc={fallbackBuiltIn.posterImage}
          title={`${fallbackBuiltIn.title} · 3天2晚长海报`}
          downloadName="武汉元旦全家游3天2晚长海报.jpg"
          onClose={() => setIsPosterOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
