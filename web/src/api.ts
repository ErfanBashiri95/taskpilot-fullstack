const API_BASE =
  (import.meta.env.VITE_API_BASE || "http://localhost:3000/api").replace(
    /\/$/,
    ""
  );

export type Task = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
  updatedAt: number;
};

// GET tasks
export async function apiList(
  filter: "all" | "active" | "completed" = "all"
): Promise<Task[]> {
  const url = new URL(API_BASE + "/tasks");
  url.searchParams.set("filter", filter);

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load tasks");
  return res.json();
}

// POST create
export async function apiCreate(title: string): Promise<Task> {
  const res = await fetch(API_BASE + "/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) throw new Error("Failed to create task");
  return res.json();
}

// PATCH toggle
export async function apiToggle(id: string): Promise<Task> {
  const res = await fetch(`${API_BASE}/tasks/${id}/toggle`, {
    method: "PATCH",
  });

  if (!res.ok) throw new Error("Failed to toggle task");
  return res.json();
}

// PATCH edit
export async function apiEdit(id: string, title: string): Promise<Task> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) throw new Error("Failed to edit task");
  return res.json();
}

// DELETE one
export async function apiDelete(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
  });

  if (!res.ok && res.status !== 404) {
    throw new Error("Failed to delete task");
  }
}

// POST clear completed
export async function apiClearCompleted(): Promise<number> {
  const res = await fetch(`${API_BASE}/tasks/clear-completed`, {
    method: "POST",
  });

  if (!res.ok) throw new Error("Failed to clear completed tasks");
  const data = await res.json();
  return data.removed ?? 0;
}
