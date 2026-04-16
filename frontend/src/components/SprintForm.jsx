import { useState } from 'react';
import { api } from '../api';

export default function SprintForm({ onCreated }) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !startDate || !endDate) return;
    setBusy(true);
    try {
      await api.createSprint({ name, startDate, endDate });
      setName(''); setStartDate(''); setEndDate('');
      onCreated?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="sprint-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Sprint name (e.g. Sprint 24)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label>Start
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </label>
      <label>End
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </label>
      <button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add Sprint'}</button>
    </form>
  );
}
