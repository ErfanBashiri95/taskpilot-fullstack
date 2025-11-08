import Database from "better-sqlite3";

export type Id = string;

export interface TaskRow {
  id: Id;
  title: string;
  done: 0 | 1;
  createdAt: number;
  updatedAt: number;
}

// در حالت عادی taskpilot.db ، در تست از متغیر محیطی استفاده می‌کنیم
const DB_FILE = process.env.DB_FILE || "taskpilot.db";
const db = new Database(DB_FILE);

// جدول
db.exec(`
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);
`);

const toRow = (r: any): TaskRow => ({
  id: String(r.id),
  title: String(r.title),
  done: r.done ? 1 : 0,
  createdAt: Number(r.createdAt),
  updatedAt: Number(r.updatedAt),
});

function makeId(): string {
  if ((globalThis as any).crypto?.randomUUID) {
    return (globalThis as any).crypto.randomUUID();
  }
  return (
    Math.random().toString(36).slice(2) +
    Date.now().toString(36)
  );
}

export function listTasks(
  filter: "all" | "active" | "completed" = "all"
): TaskRow[] {
  let rows: any[];

  if (filter === "active") {
    rows = db
      .prepare("SELECT * FROM tasks WHERE done = 0 ORDER BY createdAt DESC")
      .all();
  } else if (filter === "completed") {
    rows = db
      .prepare("SELECT * FROM tasks WHERE done = 1 ORDER BY createdAt DESC")
      .all();
  } else {
    rows = db
      .prepare("SELECT * FROM tasks ORDER BY createdAt DESC")
      .all();
  }

  return rows.map(toRow);
}

export function createTask(title: string): TaskRow {
  const now = Date.now();
  const row: TaskRow = {
    id: makeId(),
    title: title.trim(),
    done: 0,
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(
    `INSERT INTO tasks (id, title, done, createdAt, updatedAt)
     VALUES (@id, @title, @done, @createdAt, @updatedAt)`
  ).run(row);

  return row;
}

export function toggleTask(id: Id): TaskRow | undefined {
  const current = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!current) return undefined;

  const newDone = current.done ? 0 : 1;
  const now = Date.now();

  db.prepare(
    "UPDATE tasks SET done = ?, updatedAt = ? WHERE id = ?"
  ).run(newDone, now, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  return updated ? toRow(updated) : undefined;
}

export function editTask(id: Id, title: string): TaskRow | undefined {
  const trimmed = title.trim();
  if (!trimmed) return undefined;

  const now = Date.now();

  db.prepare(
    "UPDATE tasks SET title = ?, updatedAt = ? WHERE id = ?"
  ).run(trimmed, now, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  return updated ? toRow(updated) : undefined;
}

export function deleteTask(id: Id): boolean {
  const info = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return info.changes > 0;
}

export function clearCompleted(): number {
  const info = db.prepare(
    "DELETE FROM tasks WHERE done = 1"
  ).run();
  return info.changes ?? 0;
}
