import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BUILT_IN_TRIPS } from '../data/trips';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import type { CustomTrip } from '../types/trip';

interface TripsHubViewProps {
  activeTripId: string;
  customTrips: CustomTrip[];
  user: User | null;
  onRequestSignIn: () => Promise<User | null>;
  authError: string | null;
  showStandaloneLink: boolean;
  standaloneUrl: string;
  onSelectTrip: (tripId: string) => void;
}

function makeTripDocId(uid: string): string {
  const rand = Math.random().toString(36).slice(2, 6);
  return `${uid}_trip_${Date.now()}_${rand}`;
}

export function TripsHubView({
  activeTripId,
  customTrips,
  user,
  onRequestSignIn,
  authError,
  showStandaloneLink,
  standaloneUrl,
  onSelectTrip,
}: TripsHubViewProps) {
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [origin, setOrigin] = useState('合肥南');
  const [dateRange, setDateRange] = useState('');
  const [travelers, setTravelers] = useState('夫妻 2 人');
  const [summary, setSummary] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleCreateTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDest = destination.trim();
    if (!cleanTitle || !cleanDest) {
      setFormError('请填写旅途名称与目的地城市。');
      return;
    }

    setIsBusy(true);
    setFormError(null);
    try {
      const currentUser = user ?? (await onRequestSignIn());
      if (!currentUser) return;

      const tripId = makeTripDocId(currentUser.uid);
      await setDoc(doc(db, 'trips', tripId), {
        ownerId: currentUser.uid,
        title: cleanTitle.slice(0, 80),
        destination: cleanDest.slice(0, 40),
        origin: origin.trim().slice(0, 40),
        dateRange: dateRange.trim().slice(0, 60),
        travelers: travelers.trim().slice(0, 40),
        summary: summary.trim().slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle('');
      setDestination('');
      setDateRange('');
      setSummary('');
      onSelectTrip(tripId);
    } catch (err) {
      setFormError('保存新旅途失败，请稍后再试。');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'trips');
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDeleteCustomTrip(trip: CustomTrip) {
    if (!user) return;
    setIsBusy(true);
    setFormError(null);
    try {
      const checklistQuery = query(
        collection(db, 'checklistItems'),
        where('ownerId', '==', user.uid),
      );
      const snap = await getDocs(checklistQuery);
      const batch = writeBatch(db);
      snap.docs.forEach((docSnap) => {
        if (docSnap.data().tripId === trip.id) {
          batch.delete(docSnap.ref);
        }
      });
      batch.delete(doc(db, 'trips', trip.id));
      await batch.commit();

      if (activeTripId === trip.id) {
        onSelectTrip(BUILT_IN_TRIPS[0].id);
      }
    } catch (err) {
      setFormError('删除旅途失败，请稍后再试。');
      try {
        handleFirestoreError(err, OperationType.DELETE, `trips/${trip.id}`);
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <section className="view-panel hub-stack" aria-labelledby="hub-heading">
      <div className="hub-section">
        <div className="section-header">
          <h1 id="hub-heading" className="section-title">
            全部旅途
          </h1>
          <span className="section-meta">随时切换或记录下一站目的地</span>
        </div>

        <h2 className="hub-subtitle">精选深度攻略</h2>
        <div className="hub-grid">
          {BUILT_IN_TRIPS.map((trip) => {
            const isActive = activeTripId === trip.id;
            return (
              <article key={trip.id} className={`hub-trip-card${isActive ? ' is-active' : ''}`}>
                <img
                  src={trip.heroImage}
                  alt={trip.heroAlt}
                  className="hub-trip-thumb"
                />
                <div className="hub-trip-body">
                  <div className="info-card-head">
                    <span className="tag-primary">{trip.badge}</span>
                    <span className="info-card-date">{trip.dateRange}</span>
                  </div>
                  <h3 className="hub-trip-title">{trip.title}</h3>
                  <p className="hub-trip-meta">
                    {trip.origin} ⇄ {trip.destination} · {trip.travelers}
                  </p>
                  <button
                    type="button"
                    className="hub-open-btn"
                    onClick={() => onSelectTrip(trip.id)}
                  >
                    {isActive ? '继续查看' : '打开攻略'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="hub-section">
        <h2 className="hub-subtitle">规划中的新旅途</h2>
        {customTrips.length === 0 ? (
          <p className="hub-empty">
            {user
              ? '还没有新增自定义旅途，在下方填写下一站目的地即可开始规划。'
              : '登录账号后即可保存和管理多趟未来旅途；目前可先浏览上方精选攻略。'}
          </p>
        ) : (
          <div className="hub-grid">
            {customTrips.map((trip) => {
              const isActive = activeTripId === trip.id;
              return (
                <article
                  key={trip.id}
                  className={`hub-trip-card hub-custom-card${isActive ? ' is-active' : ''}`}
                >
                  <div className="hub-trip-body">
                    <div className="info-card-head">
                      <span className="tag-district">{trip.destination}</span>
                      <span className="info-card-date">{trip.dateRange || '待定日期'}</span>
                    </div>
                    <h3 className="hub-trip-title">{trip.title}</h3>
                    <p className="hub-trip-meta">
                      {trip.origin ? `${trip.origin}出发 · ` : ''}
                      {trip.travelers || '同行待定'}
                    </p>
                    {trip.summary && <p className="info-card-desc">{trip.summary}</p>}
                    <div className="hub-card-actions">
                      <button
                        type="button"
                        className="hub-open-btn"
                        onClick={() => onSelectTrip(trip.id)}
                      >
                        {isActive ? '继续规划' : '进入清单'}
                      </button>
                      <button
                        type="button"
                        className="hub-delete-btn"
                        disabled={isBusy}
                        onClick={() => handleDeleteCustomTrip(trip)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="hub-section">
        <div className="hub-form-card">
          <h2 className="hub-subtitle">＋ 新增旅途计划</h2>
          <p className="info-card-desc">
            后续想去任何城市或主题旅行（例如厦门、西安、杭州、川西），都可以先在这里建一张旅途卡片并生成专属行前清单；提交时如未登录会自动提示 Google 登录。
          </p>

          {authError && (
            <div className="auth-error-banner" role="alert">
              <p>{authError}</p>
              {showStandaloneLink && standaloneUrl && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-standalone-link"
                >
                  Open in Browser to Sign In
                </a>
              )}
            </div>
          )}

          {formError && (
            <div className="auth-error-banner" role="alert">
              <p>{formError}</p>
            </div>
          )}

          <form className="hub-form" onSubmit={handleCreateTrip}>
            <div className="hub-form-grid">
              <label className="hub-field">
                <span>旅途名称 *</span>
                <input
                  id="new-trip-title"
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：厦门五一海岛游"
                  required
                />
              </label>

              <label className="hub-field">
                <span>目的地城市 *</span>
                <input
                  id="new-trip-destination"
                  type="text"
                  maxLength={40}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="例如：厦门"
                  required
                />
              </label>

              <label className="hub-field">
                <span>出发地</span>
                <input
                  id="new-trip-origin"
                  type="text"
                  maxLength={40}
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="例如：合肥南"
                />
              </label>

              <label className="hub-field">
                <span>计划日期</span>
                <input
                  id="new-trip-dates"
                  type="text"
                  maxLength={60}
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  placeholder="例如：2027/5/1 – 5/4"
                />
              </label>

              <label className="hub-field">
                <span>同行人数</span>
                <input
                  id="new-trip-travelers"
                  type="text"
                  maxLength={40}
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  placeholder="例如：夫妻 2 人"
                />
              </label>
            </div>

            <label className="hub-field">
              <span>旅行想法 / 备忘</span>
              <input
                id="new-trip-summary"
                type="text"
                maxLength={500}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="例如：鼓浪屿住一晚、看日落、海鲜大排档"
              />
            </label>

            <button
              id="create-trip-btn"
              type="submit"
              className="checklist-add-btn"
              disabled={isBusy}
            >
              创建旅途并开始规划
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
