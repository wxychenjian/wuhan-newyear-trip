import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { NEW_TRIP_DEFAULT_CHECKLIST } from '../data/trips';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import type { CustomTrip } from '../types/trip';
import { ChecklistView } from './ChecklistView';

interface CustomTripViewProps {
  trip: CustomTrip;
  user: User | null;
  onRequestSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
  authError: string | null;
  showStandaloneLink: boolean;
  standaloneUrl: string;
}

export function CustomTripView({
  trip,
  user,
  onRequestSignIn,
  onSignOut,
  authError,
  showStandaloneLink,
  standaloneUrl,
}: CustomTripViewProps) {
  const [summaryDraft, setSummaryDraft] = useState(trip.summary);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSaveSummary(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setSavedNotice(false);
    try {
      await updateDoc(doc(db, 'trips', trip.id), {
        summary: summaryDraft.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      setSavedNotice(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `trips/${trip.id}`);
      } catch {
        // Logged above.
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="custom-trip-stack">
      <section className="custom-trip-banner" aria-label="自定义旅途概览">
        <div className="info-card-head">
          <span className="tag-primary">{trip.destination}</span>
          <span className="info-card-date">{trip.dateRange || '日期待定'}</span>
        </div>
        <h1 className="custom-trip-title">{trip.title}</h1>
        <p className="custom-trip-meta">
          {trip.origin ? `${trip.origin}出发 · ` : ''}
          {trip.travelers || '同行待定'}
        </p>

        <form className="custom-note-form" onSubmit={handleSaveSummary}>
          <input
            type="text"
            maxLength={500}
            className="checklist-input"
            value={summaryDraft}
            onChange={(e) => {
              setSummaryDraft(e.target.value);
              setSavedNotice(false);
            }}
            placeholder="记录这趟旅途的灵感、想去的景点或预算目标…"
            aria-label="旅途备忘"
          />
          <button type="submit" className="auth-btn" disabled={isSaving}>
            {savedNotice ? '已保存' : '保存备忘'}
          </button>
        </form>
      </section>

      <ChecklistView
        key={trip.id}
        tripId={trip.id}
        defaultItems={NEW_TRIP_DEFAULT_CHECKLIST}
        heading={`${trip.destination} · 专属行前清单`}
        noteText="提示：该清单仅归属当前旅途与本人账号，可随时添加或删改专属事项。"
        user={user}
        onRequestSignIn={onRequestSignIn}
        onSignOut={onSignOut}
        authError={authError}
        showStandaloneLink={showStandaloneLink}
        standaloneUrl={standaloneUrl}
      />
    </div>
  );
}
