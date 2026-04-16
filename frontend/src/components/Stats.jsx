export default function Stats({ stats }) {
  const pct = stats.stories ? Math.round((stats.done / stats.stories) * 100) : 0;
  return (
    <div className="stats">
      <div className="stat">
        <div className="stat-value">{stats.sprints}</div>
        <div className="stat-label">Sprints</div>
      </div>
      <div className="stat">
        <div className="stat-value">{stats.stories}</div>
        <div className="stat-label">Stories</div>
      </div>
      <div className="stat">
        <div className="stat-value">{stats.inProgress}</div>
        <div className="stat-label">In Progress</div>
      </div>
      <div className="stat">
        <div className="stat-value">{pct}%</div>
        <div className="stat-label">Completed</div>
      </div>
    </div>
  );
}
