import express from "express";
import cors from "cors";
import {
  listTasks,
  createTask,
  toggleTask,
  editTask,
  deleteTask,
  clearCompleted,
} from "./db";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());

// Health
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// GET /api/tasks
app.get("/api/tasks", (req, res) => {
  const filter =
    (req.query.filter as "all" | "active" | "completed") || "all";
  const tasks = listTasks(filter);
  res.json(tasks);
});

// POST /api/tasks
app.post("/api/tasks", (req, res) => {
  const { title } = req.body || {};
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = createTask(title);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id/toggle
app.patch("/api/tasks/:id/toggle", (req, res) => {
  const { id } = req.params;
  const updated = toggleTask(id);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

// PATCH /api/tasks/:id (edit title)
app.patch("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title } = req.body || {};
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const updated = editTask(id, title);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

// DELETE /api/tasks/:id
app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const ok = deleteTask(id);
  if (!ok) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

// POST /api/tasks/clear-completed
app.post("/api/tasks/clear-completed", (_req, res) => {
  const removed = clearCompleted();
  res.json({ removed });
});

// فقط در حالت عادی گوش بده، نه تو تست
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`TaskPilot API listening on http://localhost:${PORT}`);
  });
}

export default app;
