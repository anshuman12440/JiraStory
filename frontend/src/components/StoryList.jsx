import { useState } from 'react';
import { api } from '../api';

export default function StoryList({ stories, onChanged }) {
  if (stories.length === 0) {
    return <p className="muted">No stories captured yet for this sprint.</p>;
  }

  return (
    <ul className="story-list">
      {stories.map((s) => (
        <StoryItem key={s.id} story={s} onChanged={onChanged} />
      ))}
    </ul>
  );
}

function StoryItem({ story, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(story);

  async function handleSave() {
    await api.updateStory(story.id, draft);
    setEditing(false);
    onChanged?.();
  }

  async function handleDelete() {
    if (!confirm(`Delete story ${story.storyNumber}?`)) return;
    await api.deleteStory(story.id);
    onChanged?.();
  }

  if (editing) {
    return (
      <li className="story-item editing">
        <input value={draft.storyNumber} onChange={(e) => setDraft({ ...draft, storyNumber: e.target.value })} />
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
          <option>To Do</option><option>In Progress</option><option>Done</option>
        </select>
        <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        <textarea value={draft.comments} onChange={(e) => setDraft({ ...draft, comments: e.target.value })} />
        <input value={draft.documentLink} onChange={(e) => setDraft({ ...draft, documentLink: e.target.value })} />
        <div className="actions">
          <button onClick={handleSave}>Save</button>
          <button onClick={() => { setDraft(story); setEditing(false); }}>Cancel</button>
        </div>
      </li>
    );
  }

  return (
    <li className="story-item">
      <div className="story-head">
        <span className="story-num">{story.storyNumber}</span>
        <span className={`badge status-${story.status.replace(/\s+/g, '').toLowerCase()}`}>{story.status}</span>
        <strong className="story-title">{story.title}</strong>
      </div>
      {story.description && <p><b>Description:</b> {story.description}</p>}
      {story.comments && <p><b>Comments:</b> {story.comments}</p>}
      {story.documentLink && (
        <p><b>Document:</b> <a href={story.documentLink} target="_blank" rel="noreferrer">{story.documentLink}</a></p>
      )}
      <div className="actions">
        <button onClick={() => setEditing(true)}>Edit</button>
        <button onClick={handleDelete}>Delete</button>
      </div>
    </li>
  );
}
