import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { DEFAULT_CHECKLIST } from '../data/tripData';
import type { ChecklistCategory, ChecklistItem } from '../types/trip';

const STORAGE_KEY = 'wuhan-newyear-trip-checklist-v2';

const VALID_CATEGORIES = new Set<ChecklistCategory>(['行前预约', '穿衣保暖', '随身必备']);

function loadChecklist(): ChecklistItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CHECKLIST;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CHECKLIST;
    const valid = parsed.filter(
      (item): item is ChecklistItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ChecklistItem).id === 'string' &&
        typeof (item as ChecklistItem).text === 'string' &&
        typeof (item as ChecklistItem).done === 'boolean' &&
        VALID_CATEGORIES.has((item as ChecklistItem).category),
    );
    return valid.length > 0 ? valid : DEFAULT_CHECKLIST;
  } catch {
    return DEFAULT_CHECKLIST;
  }
}

export function ChecklistView() {
  const [items, setItems] = useState<ChecklistItem[]>(loadChecklist);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode failures.
    }
  }, [items]);

  const completedCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  function handleToggle(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  }

  function handleDelete(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleReset() {
    setItems(DEFAULT_CHECKLIST);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const newItem: ChecklistItem = {
      id: `custom-${Date.now()}`,
      text,
      category: '随身必备',
      done: false,
      isCustom: true,
    };
    setItems((prev) => [...prev, newItem]);
    setDraft('');
  }

  return (
    <section className="view-panel" aria-labelledby="checklist-heading">
      <div className="section-header">
        <h2 id="checklist-heading" className="section-title">
          双人行前与预约清单
        </h2>
        <span className="section-meta">自动保存在当前浏览器</span>
      </div>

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
          className="checklist-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="添加事项，如：暖宝宝、相机"
          aria-label="新增行前清单事项"
        />
        <button id="checklist-add-btn" type="submit" className="checklist-add-btn">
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
                onChange={() => handleToggle(item.id)}
              />
              <span className="checklist-body">
                <span className="checklist-text">{item.text}</span>
                <span className="checklist-category">{item.category}</span>
              </span>
            </label>
            {item.isCustom && (
              <button
                type="button"
                className="checklist-delete-btn"
                aria-label={`删除 ${item.text}`}
                onClick={() => handleDelete(item.id)}
              >
                删除
              </button>
            )}
          </li>
        ))}
      </ul>

      <p className="checklist-note">
        提示：默认包含合肥往返高铁、湖北省博物馆 17:18 抢票及元旦保暖事项；自定义数据仅保存在本地设备。
      </p>
    </section>
  );
}
