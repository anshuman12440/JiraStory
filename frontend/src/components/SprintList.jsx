import { api } from '../api';

export default function SprintList({ sprints, counts, selectedId, onSelect, onDeleted }) {
  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this sprint and all its stories?')) return;
    await api.deleteSprint(id);
    onDeleted?.();
  }

  if (sprints.length === 0) {
    return <p className="muted">No sprints yet. Click "+ New" to add one.</p>;
  }

  return (
    <ul className="sprint-list">
      {sprints.map((s) => {
        const c = counts?.[s.id] || { total: 0, done: 0 };
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
        return (
          <li
            key={s.id}
            className={s.id === selectedId ? 'active' : ''}
            onClick={() => onSelect(s.id)}
          >
            <div className="sprint-info">
              <div className="sprint-top">
                <strong>{s.name}</strong>
                <button className="link-btn" onClick={(e) => handleDelete(e, s.id)} title="Delete sprint">×</button>
              </div>
              <small>{s.startDate} → {s.endDate}</small>
              <div className="sprint-progress">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="progress-text">{c.done}/{c.total}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
