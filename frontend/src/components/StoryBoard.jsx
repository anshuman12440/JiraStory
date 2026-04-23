import { useState } from 'react';
import { api } from '../api';

const COLUMNS = [
  { key: 'To Do', label: 'To Do', cls: 'col-todo' },
  { key: 'In Progress', label: 'In Progress', cls: 'col-inprogress' },
  { key: 'Done', label: 'Done', cls: 'col-done' },
];

export default function StoryBoard({ stories, onChanged }) {
  if (stories.length === 0) {
    return (
      <div className="empty small">
        <div className="empty-icon">○</div>
        <p>No stories yet. Click "+ Add Story" above.</p>
      </div>
    );
  }

  return (
    <div className="board">
      {COLUMNS.map((col) => {
        const items = stories.filter(s => s.status === col.key);
        return (
          <section key={col.key} className={`board-col ${col.cls}`}>
            <header className="board-col-head">
              <span className="dot" />
              <h4>{col.label}</h4>
              <span className="col-count">{items.length}</span>
            </header>
            <div className="board-col-body">
              {items.length === 0 && <p className="muted small">Empty</p>}
              {items.map(s => (
                <StoryCard key={s.id} story={s} onChanged={onChanged} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function StoryCard({ story, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(story);

  async function handleSave() {
    await api.updateStory(story.id, draft);
    setEditing(false);
    onChanged?.();
  }

  async function handleDelete(e) {
    e.stopPropagation();
    if (!confirm(`Delete story ${story.storyNumber}?`)) return;
    await api.deleteStory(story.id);
    onChanged?.();
  }

  async function handleStatusChange(e) {
    e.stopPropagation();
    const newStatus = e.target.value;
    await api.updateStory(story.id, { ...story, status: newStatus });
    onChanged?.();
  }

  if (editing) {
    return (
      <div className="story-card editing" onClick={(e) => e.stopPropagation()}>
        <input value={draft.storyNumber} onChange={(e) => setDraft({ ...draft, storyNumber: e.target.value })} />
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
          <option>To Do</option><option>In Progress</option><option>Done</option>
        </select>
        <textarea placeholder="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        <textarea placeholder="Comments" value={draft.comments} onChange={(e) => setDraft({ ...draft, comments: e.target.value })} />
        <input placeholder="Document link" value={draft.documentLink} onChange={(e) => setDraft({ ...draft, documentLink: e.target.value })} />
        <div className="card-actions">
          <button className="primary-btn small" onClick={handleSave}>Save</button>
          <button className="ghost-btn" onClick={() => { setDraft(story); setEditing(false); }}>Cancel</button>
        </div>
      </div>
    );
  }

  const hasDetails = story.description || story.comments || story.documentLink;

  function handleDragStart(e) {
    e.dataTransfer.setData('application/x-story', JSON.stringify(story));
    e.dataTransfer.effectAllowed = 'copy';
  }

  return (
    <article
      className="story-card"
      draggable={!editing}
      onDragStart={handleDragStart}
      onClick={() => hasDetails && setExpanded(v => !v)}
    >
      <div className="card-top">
        <span className="story-num">{story.storyNumber}</span>
        <select
          className={`card-status status-${story.status.replace(/\s+/g, '').toLowerCase()}`}
          value={story.status}
          onChange={handleStatusChange}
          onClick={(e) => e.stopPropagation()}
        >
          <option>To Do</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
      </div>
      <h5 className="card-title">{story.title}</h5>

      {expanded && hasDetails && (
        <div className="card-details">
          {story.description && <p><b>Description</b>{story.description}</p>}
          {story.comments && <p><b>Comments</b>{story.comments}</p>}
          {story.documentLink && (
            <p><b>Link</b>
              <a href={story.documentLink} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                {story.documentLink}
              </a>
            </p>
          )}
        </div>
      )}

      <div className="card-actions" onClick={(e) => e.stopPropagation()}>
        {hasDetails && (
          <button className="ghost-btn small" onClick={(e) => { e.stopPropagation(); setExpanded(v => !v); }}>
            {expanded ? 'Hide' : 'Details'}
          </button>
        )}
        <button className="ghost-btn small" onClick={(e) => { e.stopPropagation(); setEditing(true); }}>Edit</button>
        <button className="ghost-btn small danger" onClick={handleDelete}>Delete</button>
      </div>
    </article>
  );
}
