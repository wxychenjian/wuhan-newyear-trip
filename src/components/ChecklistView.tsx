import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_CHECKLIST } from '../data/tripData';
import {
  OperationType,
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedPreview,
  signInWithGoogle,
} from '../lib/firebase';
import type { ChecklistCategory, ChecklistItem } from '../types/trip';

const COLLECTION_NAME = 'checklistItems';
const MAX_ITEM_LENGTH = 120;

interface SyncedChecklistItem extends ChecklistItem {
  order: number;
}

const VALID_CATEGORIES = new Set<ChecklistCategory>(['行前预约', '穿衣保暖', '随身必备']);

function mapDefaultItems(): SyncedChecklistItem[] {
  return DEFAULT_CHECKLIST.map((item, index) => ({
    ...item,
    isCustom: false,
    order: index,
  }));
}

function defaultDocId(uid: string, itemId: string): string {
  return `${uid}_${itemId}`;
}

export function ChecklistView() {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<SyncedChecklistItem[]>(mapDefaultItems);
  const [hasRemoteDocs, setHasRemoteDocs] = useState(false);
  const [draft, setDraft] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showStandaloneLink, setShowStandaloneLink] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    setStandaloneUrl(getStandaloneUrl());
    let unsubSnapshot: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      if (unsubSnapshot) {
        unsubSnapshot();
        unsubSnapshot = null;
      }
      setUser(nextUser);
      setAuthError(null);
      setShowStandaloneLink(false);

      if (!nextUser) {
        setHasRemoteDocs(false);
        setItems(mapDefaultItems());
        return;
      }

      const itemsQuery = query(
        collection(db, COLLECTION_NAME),
        where('ownerId', '==', nextUser.uid),
      );

      unsubSnapshot = onSnapshot(
        itemsQuery,
        (snapshot) => {
          if (snapshot.empty) {
            setHasRemoteDocs(false);
            setItems(mapDefaultItems());
            return;
          }

          const remoteItems: SyncedChecklistItem[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const rawCategory = data.category as ChecklistCategory;
            const category: ChecklistCategory = VALID_CATEGORIES.has(rawCategory)
              ? rawCategory
              : '随身必备';
            if (typeof data.text === 'string' && typeof data.done === 'boolean') {
              remoteItems.push({
                id: docSnap.id,
                text: data.text,
                category,
                done: data.done,
                isCustom: Boolean(data.isCustom),
                order: typeof data.order === 'number' ? data.order : 9999,
              });
            }
          });
          remoteItems.sort((a, b) => a.order - b.order);
          setHasRemoteDocs(true);
          setItems(remoteItems);
        },
        (err) => {
          setStatusNotice('清单暂时无法同步，请稍后刷新页面重试。');
          try {
            handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
          } catch {
            // Structured error already logged inside handleFirestoreError.
          }
        },
      );
    });

    return () => {
      if (unsubSnapshot) unsubSnapshot();
      unsubAuth();
    };
  }, []);

  async function ensureSignedInUser(): Promise<User | null> {
    if (auth.currentUser) {
      return auth.currentUser;
    }
    setAuthError(null);
    setStatusNotice(null);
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

  async function seedDefaultsForUser(
    uid: string,
    toggleDefaultId?: string,
    extraItemText?: string,
  ): Promise<void> {
    const batch = writeBatch(db);
    DEFAULT_CHECKLIST.forEach((def, index) => {
      const ref = doc(db, COLLECTION_NAME, defaultDocId(uid, def.id));
      const done = toggleDefaultId === def.id ? !def.done : def.done;
      batch.set(ref, {
        ownerId: uid,
        text: def.text,
        category: def.category,
        done,
        isCustom: false,
        order: index,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    if (extraItemText) {
      const customRef = doc(collection(db, COLLECTION_NAME));
      batch.set(customRef, {
        ownerId: uid,
        text: extraItemText,
        category: '随身必备',
        done: false,
        isCustom: true,
        order: DEFAULT_CHECKLIST.length,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  }

  async function handleSignInClick() {
    setIsBusy(true);
    try {
      await ensureSignedInUser();
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSignOutClick() {
    setIsBusy(true);
    setAuthError(null);
    setStatusNotice(null);
    try {
      await signOut(auth);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleToggle(item: SyncedChecklistItem) {
    setIsBusy(true);
    setStatusNotice(null);
    try {
      const currentUser = await ensureSignedInUser();
      if (!currentUser) return;

      const itemsQuery = query(
        collection(db, COLLECTION_NAME),
        where('ownerId', '==', currentUser.uid),
      );
      const snap = hasRemoteDocs ? null : await getDocs(itemsQuery);

      if (!hasRemoteDocs && (!snap || snap.empty)) {
        await seedDefaultsForUser(currentUser.uid, item.id);
        return;
      }

      const targetId = item.id.startsWith(`${currentUser.uid}_`)
        ? item.id
        : defaultDocId(currentUser.uid, item.id);

      let currentDone = item.done;
      if (snap && !snap.empty) {
        const matched = snap.docs.find((d) => d.id === item.id || d.id === targetId);
        if (matched) {
          currentDone = Boolean(matched.data().done);
          await updateDoc(matched.ref, {
            done: !currentDone,
            updatedAt: serverTimestamp(),
          });
          return;
        }
      }

      const targetRef = doc(db, COLLECTION_NAME, item.id);
      await updateDoc(targetRef, {
        done: !currentDone,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setStatusNotice('保存勾选状态失败，请稍后重试。');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${COLLECTION_NAME}/${item.id}`);
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDelete(item: SyncedChecklistItem) {
    if (!auth.currentUser) return;
    setIsBusy(true);
    setStatusNotice(null);
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, item.id));
    } catch (err) {
      setStatusNotice('删除事项失败，请稍后重试。');
      try {
        handleFirestoreError(err, OperationType.DELETE, `${COLLECTION_NAME}/${item.id}`);
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function handleReset() {
    setIsBusy(true);
    setStatusNotice(null);
    try {
      const currentUser = await ensureSignedInUser();
      if (!currentUser) return;

      const itemsQuery = query(
        collection(db, COLLECTION_NAME),
        where('ownerId', '==', currentUser.uid),
      );
      const snap = await getDocs(itemsQuery);

      if (snap.empty) {
        await seedDefaultsForUser(currentUser.uid);
        return;
      }

      const batch = writeBatch(db);
      const existingById = new Map(snap.docs.map((d) => [d.id, d]));

      snap.docs.forEach((docSnap) => {
        if (docSnap.data().isCustom) {
          batch.delete(docSnap.ref);
        }
      });

      DEFAULT_CHECKLIST.forEach((def, index) => {
        const docId = defaultDocId(currentUser.uid, def.id);
        const existing = existingById.get(docId);
        if (existing) {
          batch.update(existing.ref, {
            text: def.text,
            category: def.category,
            done: false,
            order: index,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(doc(db, COLLECTION_NAME, docId), {
            ownerId: currentUser.uid,
            text: def.text,
            category: def.category,
            done: false,
            isCustom: false,
            order: index,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });

      await batch.commit();
    } catch (err) {
      setStatusNotice('重置默认清单失败，请稍后重试。');
      try {
        handleFirestoreError(err, OperationType.WRITE, COLLECTION_NAME);
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (text.length > MAX_ITEM_LENGTH) {
      setStatusNotice(`每条事项最多 ${MAX_ITEM_LENGTH} 个字符。`);
      return;
    }

    setIsBusy(true);
    setStatusNotice(null);
    try {
      const currentUser = await ensureSignedInUser();
      if (!currentUser) return;

      const itemsQuery = query(
        collection(db, COLLECTION_NAME),
        where('ownerId', '==', currentUser.uid),
      );
      const snap = hasRemoteDocs ? null : await getDocs(itemsQuery);

      if (!hasRemoteDocs && (!snap || snap.empty)) {
        await seedDefaultsForUser(currentUser.uid, undefined, text);
        setDraft('');
        return;
      }

      const maxOrder = items.reduce((max, item) => (item.order > max ? item.order : max), -1);
      const nextOrder = Math.min(maxOrder + 1, 10000);
      const newDocRef = doc(collection(db, COLLECTION_NAME));

      await setDoc(newDocRef, {
        ownerId: currentUser.uid,
        text,
        category: '随身必备',
        done: false,
        isCustom: true,
        order: nextOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDraft('');
    } catch (err) {
      setStatusNotice('新增事项失败，请稍后重试。');
      try {
        handleFirestoreError(err, OperationType.CREATE, COLLECTION_NAME);
      } catch {
        // Logged above.
      }
    } finally {
      setIsBusy(false);
    }
  }

  const completedCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <section className="view-panel" aria-labelledby="checklist-heading">
      <div className="section-header">
        <h2 id="checklist-heading" className="section-title">
          双人行前与预约清单
        </h2>
        <span className="section-meta">{user ? '已同步至个人账号' : '登录后云端保存进度'}</span>
      </div>

      <div className="auth-bar">
        {user ? (
          <>
            <span className="auth-user-info">
              已登录：{user.displayName || user.email || '当前账号'}
            </span>
            <button
              id="google-signout-btn"
              type="button"
              className="auth-btn auth-btn-secondary"
              disabled={isBusy}
              onClick={handleSignOutClick}
            >
              退出登录
            </button>
          </>
        ) : (
          <>
            <span className="auth-user-info">浏览免登录；勾选或新增事项时登录即可跨设备同步</span>
            <button
              id="google-signin-btn"
              type="button"
              className="auth-btn"
              disabled={isBusy}
              onClick={handleSignInClick}
            >
              使用 Google 账号登录
            </button>
          </>
        )}
      </div>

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

      {statusNotice && (
        <div className="auth-error-banner" role="alert">
          <p>{statusNotice}</p>
        </div>
      )}

      <div className="progress-panel">
        <div className="progress-header">
          <span className="progress-label">准备进度</span>
          <div className="progress-actions">
            <span className="progress-count">
              {completedCount} / {totalCount}（{progressPercent}%）
            </span>
            <button
              id="checklist-reset-btn"
              type="button"
              className="checklist-reset-btn"
              disabled={isBusy}
              onClick={handleReset}
            >
              重置默认
            </button>
          </div>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="行前清单完成度"
        >
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <form className="checklist-form" onSubmit={handleSubmit}>
        <input
          id="checklist-input"
          type="text"
          maxLength={MAX_ITEM_LENGTH}
          className="checklist-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="添加事项，如：暖宝宝、相机"
          aria-label="新增行前清单事项"
        />
        <button id="checklist-add-btn" type="submit" className="checklist-add-btn" disabled={isBusy}>
          添加
        </button>
      </form>

      <ul className="checklist-list">
        {items.map((item) => (
          <li key={item.id} className={`checklist-row${item.done ? ' is-done' : ''}`}>
            <label className="checklist-label">
              <input
                type="checkbox"
                className="checklist-checkbox"
                checked={item.done}
                disabled={isBusy}
                onChange={() => handleToggle(item)}
              />
              <span className="checklist-body">
                <span className="checklist-text">{item.text}</span>
                <span className="checklist-category">{item.category}</span>
              </span>
            </label>
            {item.isCustom && user && (
              <button
                type="button"
                className="checklist-delete-btn"
                disabled={isBusy}
                aria-label={`删除 ${item.text}`}
                onClick={() => handleDelete(item)}
              >
                删除
              </button>
            )}
          </li>
        ))}
      </ul>

      <p className="checklist-note">
        提示：默认包含合肥往返高铁、湖北省博物馆 17:18 抢票及元旦保暖事项；登录后的进度仅本人账号可见并自动同步。
      </p>
    </section>
  );
}
