import { useState } from 'react';
import { api } from '../api';

const EMPTY = {
  storyNumber: '',
  title: '',
  description: '',
  comments: '',
  documentLink: '',
  status: 'To Do',
};

export default function StoryForm({ sprintId, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.storyNumber || !form.title) return;
    setBusy(true);
    try {
      await api.createStory(sprintId, form);
      setForm(EMPTY);
      setOpen(false);
      onCreated?.();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="add-story-btn" onClick={() => setOpen(true)}>
        + Add Story
      </button>
    );
  }

  return (
    <form className="story-form" onSubmit={handleSubmit}>
      <div className="form-head">
        <h3>New Story</h3>
        <button type="button" className="ghost-btn" onClick={() => { setOpen(false); setForm(EMPTY); }}>Cancel</button>
      </div>
      <div className="row">
        <input
          placeholder="Story # (e.g. JIRA-1234)"
          value={form.storyNumber}
          onChange={(e) => update('storyNumber', e.target.value)}
        />
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
        />
        <select value={form.status} onChange={(e) => update('status', e.target.value)}>
          <option>To Do</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
      </div>
      <textarea
        placeholder="Description / what was done"
        value={form.description}
        onChange={(e) => update('description', e.target.value)}
      />
      <textarea
        placeholder="Comments"
        value={form.comments}
        onChange={(e) => update('comments', e.target.value)}
      />
      <input
        placeholder="Document link (Confluence, Google Doc, etc.)"
        value={form.documentLink}
        onChange={(e) => update('documentLink', e.target.value)}
      />
      <button type="submit" disabled={busy} className="primary-btn">
        {busy ? 'Saving…' : 'Save Story'}
      </button>
    </form>
  );
}
