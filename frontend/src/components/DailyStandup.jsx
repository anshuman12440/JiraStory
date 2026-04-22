import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function DailyStandup({ sprintId }) {
  const [date, setDate] = useState(today());
  const [items, setItems] = useState([]);
  const [freeNote, setFreeNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  async function load() {
    if (!sprintId) return;
    setLoading(true);
    try {
      const data = await api.listStandups(sprintId, date);
      const sorted = [...data].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
      setItems(sorted);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [sprintId, date]);

  const usedStoryIds = useMemo(
    () => new Set(items.map(i => i.storyId).filter(Boolean)),
    [items]
  );

  function handleDragOver(e) {
    if (Array.from(e.dataTransfer.types).includes('application/x-story')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      setDragOver(true);
    }
  }

  function handleDragLeave(e) {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragOver(false);
  }

  async function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    let story;
    try {
      story = JSON.parse(e.dataTransfer.getData('application/x-story'));
    } catch {
      return;
    }
    if (!story?.id) return;
    if (usedStoryIds.has(story.id)) {
      setError(`${story.storyNumber} is already in today's standup.`);
      return;
    }
    try {
      await api.createStandup(sprintId, {
        storyId: story.id,
        storyNumber: story.storyNumber,
        title: story.title,
        status: story.status,
        note: '',
        date,
      });
      await load();
    } catch (err) { setError(err.message); }
  }

  async function addFreeNote(e) {
    e.preventDefault();
    if (!freeNote.trim()) return;
    try {
      await api.createStandup(sprintId, {
        storyId: '',
        storyNumber: '',
        title: freeNote.trim(),
        status: '',
        note: '',
        date,
      });
      setFreeNote('');
      await load();
    } catch (e) { setError(e.message); }
  }

  async function updateNote(id, note) {
    try {
      await api.updateStandup(id, { note });
      setItems(items.map(i => i.id === id ? { ...i, note } : i));
    } catch (e) { setError(e.message); }
  }

  async function remove(id) {
    if (!confirm('Remove from today\'s standup?')) return;
    try {
      await api.deleteStandup(id);
      setItems(items.filter(i => i.id !== id));
    } catch (e) { setError(e.message); }
  }

  return (
    <section
      className={`standup ${dragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="standup-head">
        <div className="standup-title">
          <h3>Daily Standup</h3>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="standup-date"
          />
        </div>
        <span className="standup-hint">Drag a story card here to add it →</span>
      </header>

      {error && (
        <div className="standup-error">
          {error}
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className={`standup-dropzone ${dragOver ? 'active' : ''}`}>
        {dragOver ? 'Release to add to standup' : 'Drop a story here'}
      </div>

      <form className="standup-freeform" onSubmit={addFreeNote}>
        <input
          type="text"
          placeholder="Or add a free-form note (blockers, meetings, etc.)..."
          value={freeNote}
          onChange={(e) => setFreeNote(e.target.value)}
        />
        <button type="submit" className="ghost-btn small" disabled={!freeNote.trim()}>Add</button>
      </form>

      {loading ? (
        <p className="muted small">Loading...</p>
      ) : items.length === 0 ? (
        <p className="muted small standup-empty">Nothing logged for {date} yet.</p>
      ) : (
        <ul className="standup-list">
          {items.map(item => (
            <li key={item.id} className="standup-item">
              <div className="standup-item-top">
                {item.storyNumber && <span className="story-num">{item.storyNumber}</span>}
                <span className="standup-item-title">{item.title}</span>
                {item.status && (
                  <span className={`pill status-${item.status.replace(/\s+/g, '').toLowerCase()}`}>
                    {item.status}
                  </span>
                )}
                <button className="ghost-btn small danger" onClick={() => remove(item.id)}>Delete</button>
              </div>
              <textarea
                className="standup-note"
                placeholder="What did you do? What's next? Any blockers?"
                defaultValue={item.note || ''}
                onBlur={(e) => {
                  if (e.target.value !== (item.note || '')) updateNote(item.id, e.target.value);
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
