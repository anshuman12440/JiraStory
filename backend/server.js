import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import 'dotenv/config';

const { MONGODB_URI, PORT = 4000, FRONTEND_URL } = process.env;

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is not set. Create a .env file (see .env.example).');
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);
console.log('Connected to MongoDB');

const sprintSchema = new mongoose.Schema({
  _id: { type: String, default: () => nanoid(8) },
  name: String,
  startDate: String,
  endDate: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
}, { versionKey: false });

const storySchema = new mongoose.Schema({
  _id: { type: String, default: () => nanoid(8) },
  sprintId: String,
  storyNumber: String,
  title: String,
  description: String,
  comments: String,
  documentLink: String,
  status: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
}, { versionKey: false });

const standupSchema = new mongoose.Schema({
  _id: { type: String, default: () => nanoid(8) },
  sprintId: String,
  storyId: String,
  storyNumber: String,
  title: String,
  status: String,
  note: String,
  date: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
}, { versionKey: false });

const Sprint = mongoose.model('Sprint', sprintSchema);
const Story = mongoose.model('Story', storySchema);
const Standup = mongoose.model('Standup', standupSchema);

const toSprint = (d) => ({ id: d._id, name: d.name, startDate: d.startDate, endDate: d.endDate, createdAt: d.createdAt });
const toStory = (d) => ({
  id: d._id, sprintId: d.sprintId, storyNumber: d.storyNumber, title: d.title,
  description: d.description, comments: d.comments, documentLink: d.documentLink,
  status: d.status, createdAt: d.createdAt,
});
const toStandup = (d) => ({
  id: d._id, sprintId: d.sprintId, storyId: d.storyId, storyNumber: d.storyNumber,
  title: d.title, status: d.status, note: d.note, date: d.date, createdAt: d.createdAt,
});

const app = express();
app.use(cors({ origin: FRONTEND_URL ? FRONTEND_URL.split(',').map(s => s.trim()) : true }));
app.use(express.json({ limit: '5mb' }));

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// ---------- Sprints ----------
app.get('/api/sprints', wrap(async (req, res) => {
  const list = await Sprint.find().lean();
  res.json(list.map(toSprint));
}));

app.post('/api/sprints', wrap(async (req, res) => {
  const { name, startDate, endDate } = req.body;
  if (!name || !startDate || !endDate) {
    return res.status(400).json({ error: 'name, startDate, endDate are required' });
  }
  const sp = await Sprint.create({ name, startDate, endDate });
  res.status(201).json(toSprint(sp));
}));

app.delete('/api/sprints/:id', wrap(async (req, res) => {
  await Sprint.findByIdAndDelete(req.params.id);
  await Story.deleteMany({ sprintId: req.params.id });
  await Standup.deleteMany({ sprintId: req.params.id });
  res.status(204).end();
}));

// ---------- Stories ----------
app.get('/api/stories', wrap(async (req, res) => {
  const list = await Story.find().lean();
  res.json(list.map(toStory));
}));

app.get('/api/sprints/:sprintId/stories', wrap(async (req, res) => {
  const list = await Story.find({ sprintId: req.params.sprintId }).lean();
  res.json(list.map(toStory));
}));

app.post('/api/sprints/:sprintId/stories', wrap(async (req, res) => {
  const { storyNumber, title, description = '', comments = '', documentLink = '', status = 'To Do' } = req.body;
  if (!storyNumber || !title) {
    return res.status(400).json({ error: 'storyNumber and title are required' });
  }
  const exists = await Sprint.exists({ _id: req.params.sprintId });
  if (!exists) return res.status(404).json({ error: 'sprint not found' });

  const st = await Story.create({
    sprintId: req.params.sprintId,
    storyNumber, title, description, comments, documentLink, status,
  });
  res.status(201).json(toStory(st));
}));

app.put('/api/stories/:id', wrap(async (req, res) => {
  const { id, _id, ...updates } = req.body;
  const st = await Story.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!st) return res.status(404).json({ error: 'story not found' });
  res.json(toStory(st));
}));

app.delete('/api/stories/:id', wrap(async (req, res) => {
  await Story.findByIdAndDelete(req.params.id);
  await Standup.deleteMany({ storyId: req.params.id });
  res.status(204).end();
}));

// ---------- Daily Standup ----------
app.get('/api/sprints/:sprintId/standups', wrap(async (req, res) => {
  const filter = { sprintId: req.params.sprintId };
  if (req.query.date) filter.date = req.query.date;
  const list = await Standup.find(filter).lean();
  res.json(list.map(toStandup));
}));

app.post('/api/sprints/:sprintId/standups', wrap(async (req, res) => {
  const { storyId = '', storyNumber = '', title = '', status = '', note = '', date } = req.body;
  if (!date) return res.status(400).json({ error: 'date is required' });
  if (!title && !note) return res.status(400).json({ error: 'title or note is required' });
  const exists = await Sprint.exists({ _id: req.params.sprintId });
  if (!exists) return res.status(404).json({ error: 'sprint not found' });

  const su = await Standup.create({
    sprintId: req.params.sprintId,
    storyId, storyNumber, title, status, note, date,
  });
  res.status(201).json(toStandup(su));
}));

app.put('/api/standups/:id', wrap(async (req, res) => {
  const { id, _id, ...updates } = req.body;
  const su = await Standup.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!su) return res.status(404).json({ error: 'standup not found' });
  res.json(toStandup(su));
}));

app.delete('/api/standups/:id', wrap(async (req, res) => {
  await Standup.findByIdAndDelete(req.params.id);
  res.status(204).end();
}));

app.use((err, req, res, next) => {
  console.error('API error:', err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
