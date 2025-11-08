import express from "express";
import cors from "cors";
import { nanoid } from "nanoid";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true }));
app.use(express.json());

let tasks = []; // {id,title,done,createdAt,updatedAt}

app.get("/health", (req, res) => res.json({ ok: true }));

app.get("/tasks", (req, res) => {
  const filter = String(req.query.filter || "all");
  let list = [...tasks].sort((a, b) => b.createdAt - a.createdAt);
  if (filter === "active") list = list.filter(t => !t.done);
  if (filter === "completed") list = list.filter(t => t.done);
  res.json(list);
});

app.post("/tasks", (req, res) => {
  const title = String(req.body?.title || "").trim();
  if (!title) return res.status(400).json({ error: "title required" });
  const now = Date.now();
  const row = { id: nanoid(), title, done: false, createdAt: now, updatedAt: now };
  tasks.push(row);
  res.status(201).json(row);
});

app.patch("/tasks/:id", (req, res) => {
  const t = tasks.find(x => x.id === req.params.id);
  if (!t) return res.sendStatus(404);
  if (typeof req.body.title === "string") t.title = req.body.title.trim();
  if (typeof req.body.done === "boolean") t.done = req.body.done;
  t.updatedAt = Date.now();
  res.json(t);
});

app.delete("/tasks/:id", (req, res) => {
  const before = tasks.length;
  tasks = tasks.filter(x => x.id !== req.params.id);
  if (tasks.length === before) return res.sendStatus(404);
  res.sendStatus(204);
});

app.post("/tasks:clearCompleted", (req, res) => {
  tasks = tasks.filter(t => !t.done);
  res.sendStatus(204);
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
