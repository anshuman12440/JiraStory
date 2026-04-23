import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import SprintForm from './components/SprintForm';
import SprintList from './components/SprintList';
import StoryForm from './components/StoryForm';
import StoryBoard from './components/StoryBoard';
import Stats from './components/Stats';
import DailyStandup from './components/DailyStandup';

export default function App() {
  const [sprints, setSprints] = useState([]);
  const [selectedSprintId, setSelectedSprintId] = useState(null);
  const [stories, setStories] = useState([]);
  const [allStories, setAllStories] = useState([]);
  const [search, setSearch] = useState('');
  const [showSprintForm, setShowSprintForm] = useState(false);
  const [showStandup, setShowStandup] = useState(false);
  const [error, setError] = useState('');

  async function loadSprints() {
    try {
      const data = await api.listSprints();
      const sorted = [...data].sort((a, b) => b.startDate.localeCompare(a.startDate));
      setSprints(sorted);
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadAllStories() {
    try {
      const data = await api.listAllStories();
      setAllStories(data);
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadStories(sprintId) {
    if (!sprintId) return setStories([]);
    try {
      const data = await api.listStories(sprintId);
      const sorted = [...data].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setStories(sorted);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { loadSprints(); }, []);
  useEffect(() => { loadStories(selectedSprintId); }, [selectedSprintId]);
  useEffect(() => { if (sprints.length) loadAllStories(); }, [sprints]);

  const selectedSprint = sprints.find(s => s.id === selectedSprintId) || null;

  const storyCounts = useMemo(() => {
    const byId = {};
    for (const sp of sprints) byId[sp.id] = { total: 0, done: 0 };
    for (const st of allStories) {
      if (!byId[st.sprintId]) continue;
      byId[st.sprintId].total++;
      if (st.status === 'Done') byId[st.sprintId].done++;
    }
    return byId;
  }, [sprints, allStories]);

  const stats = useMemo(() => {
    const total = allStories.length;
    const done = allStories.filter(s => s.status === 'Done').length;
    const inProgress = allStories.filter(s => s.status === 'In Progress').length;
    return { sprints: sprints.length, stories: total, done, inProgress };
  }, [sprints, allStories]);

  const filteredStories = useMemo(() => {
    if (!search.trim()) return stories;
    const q = search.toLowerCase();
    return stories.filter(s =>
      (s.storyNumber || '').toLowerCase().includes(q) ||
      (s.title || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q) ||
      (s.comments || '').toLowerCase().includes(q)
    );
  }, [stories, search]);

  function refreshAll() {
    loadSprints();
    if (selectedSprintId) loadStories(selectedSprintId);
  }

  return (
    <div className="app">
      <header>
        <div className="header-content">
          <div>
            <h1>Jira Story Capture</h1>
            <p className="subtitle">Track the stories you worked on, sprint by sprint.</p>
          </div>
          <Stats stats={stats} />
        </div>
      </header>

      {error && (
        <div className="error">
          <span><b>Error:</b> {error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="layout">
        <aside className="sidebar">
          <div className="section-head">
            <h2>Sprints</h2>
            <button className="ghost-btn" onClick={() => setShowSprintForm(v => !v)}>
              {showSprintForm ? '− Close' : '+ New'}
            </button>
          </div>
          {showSprintForm && (
            <SprintForm onCreated={() => { loadSprints(); setShowSprintForm(false); }} />
          )}
          <SprintList
            sprints={sprints}
            counts={storyCounts}
            selectedId={selectedSprintId}
            onSelect={setSelectedSprintId}
            onDeleted={() => { loadSprints(); setSelectedSprintId(null); }}
          />
        </aside>

        <main className="content">
          {selectedSprint ? (
            <>
              <div className="sprint-header">
                <div>
                  <h2>{selectedSprint.name}</h2>
                  <span className="dates">
                    {selectedSprint.startDate} → {selectedSprint.endDate}
                  </span>
                </div>
                <div className="sprint-header-actions">
                  <button
                    className="ghost-btn"
                    onClick={() => setShowStandup(v => !v)}
                  >
                    {showStandup ? 'Hide Standup' : 'Daily Standup'}
                  </button>
                  <input
                    type="search"
                    className="search"
                    placeholder="Search stories..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {showStandup && (
                <DailyStandup sprintId={selectedSprint.id} />
              )}

              <StoryForm
                sprintId={selectedSprint.id}
                onCreated={() => loadStories(selectedSprint.id)}
              />
              <StoryBoard
                stories={filteredStories}
                onChanged={() => { loadStories(selectedSprint.id); refreshAll(); }}
              />
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon">◇</div>
              <h3>No sprint selected</h3>
              <p>Create a sprint on the left to start capturing stories.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
