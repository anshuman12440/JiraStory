import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, 'data.json');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Wrapper so async route errors reach the error middleware (Express 4 doesn't auto-forward rejected promises)
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function readData() {
  if (!existsSync(DATA_FILE)) {
    return { sprints: [], stories: [] };
  }
  const raw = await readFile(DATA_FILE, 'utf-8');
  if (!raw.trim()) return { sprints: [], stories: [] };
  return JSON.parse(raw);
}

async function writeData(data) {
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// ---------- Sprints ----------
app.get('/api/sprints', wrap(async (req, res) => {
  const data = await readData();
  res.json(data.sprints);
}));

app.post('/api/sprints', wrap(async (req, res) => {
  const { name, startDate, endDate } = req.body;
  if (!name || !startDate || !endDate) {
    return res.status(400).json({ error: 'name, startDate, endDate are required' });
  }
  const data = await readData();
  const sprint = { id: nanoid(8), name, startDate, endDate, createdAt: new Date().toISOString() };
  data.sprints.push(sprint);
  await writeData(data);
  res.status(201).json(sprint);
}));

app.delete('/api/sprints/:id', wrap(async (req, res) => {
  const data = await readData();
  data.sprints = data.sprints.filter(s => s.id !== req.params.id);
  data.stories = data.stories.filter(s => s.sprintId !== req.params.id);
  await writeData(data);
  res.status(204).end();
}));

// ---------- Stories ----------
app.get('/api/sprints/:sprintId/stories', wrap(async (req, res) => {
  const data = await readData();
  res.json(data.stories.filter(s => s.sprintId === req.params.sprintId));
}));

app.post('/api/sprints/:sprintId/stories', wrap(async (req, res) => {
  const { storyNumber, title, description, comments, documentLink, status } = req.body;
  if (!storyNumber || !title) {
    return res.status(400).json({ error: 'storyNumber and title are required' });
  }
  const data = await readData();
  const sprintExists = data.sprints.some(s => s.id === req.params.sprintId);
  if (!sprintExists) return res.status(404).json({ error: 'sprint not found' });

  const story = {
    id: nanoid(8),
    sprintId: req.params.sprintId,
    storyNumber,
    title,
    description: description || '',
    comments: comments || '',
    documentLink: documentLink || '',
    status: status || 'To Do',
    createdAt: new Date().toISOString(),
  };
  data.stories.push(story);
  await writeData(data);
  res.status(201).json(story);
}));

app.put('/api/stories/:id', wrap(async (req, res) => {
  const data = await readData();
  const idx = data.stories.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'story not found' });
  data.stories[idx] = { ...data.stories[idx], ...req.body, id: data.stories[idx].id };
  await writeData(data);
  res.json(data.stories[idx]);
}));

app.delete('/api/stories/:id', wrap(async (req, res) => {
  const data = await readData();
  data.stories = data.stories.filter(s => s.id !== req.params.id);
  await writeData(data);
  res.status(204).end();
}));

app.use((err, req, res, next) => {
  console.error('API error:', err);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
