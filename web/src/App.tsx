import { useEffect, useState } from "react";
import {
  apiList,
  apiCreate,
  apiToggle,
  apiEdit,
  apiDelete,
  apiClearCompleted,
  type Task,
} from "./api";

type Filter = "all" | "active" | "completed";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // بارگذاری اولیه و هر بار تغییر فیلتر
  useEffect(() => {
    loadTasks(filter);
  }, [filter]);

  async function loadTasks(currentFilter: Filter) {
    try {
      setLoading(true);
      setError(null);
      const data = await apiList(currentFilter);
      setTasks(data);
    } catch (err: any) {
      console.error(err);
      setError("Error loading tasks");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    try {
      setError(null);
      const created = await apiCreate(title);
      // چون API همزمان تو دیتابیس ذخیره می‌کنه، می‌تونیم همون local رو آپدیت کنیم
      setTasks((prev) => [created, ...prev]);
      setNewTitle("");
    } catch (err: any) {
      console.error(err);
      setError("Error: failed to create task");
    }
  }

  async function handleToggle(id: string) {
    try {
      setError(null);
      const updated = await apiToggle(id);
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
    } catch (err: any) {
      console.error(err);
      setError("Error: failed to toggle task");
    }
  }

  async function handleDelete(id: string) {
    try {
      setError(null);
      await apiDelete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      console.error(err);
      setError("Error: failed to delete task");
    }
  }

  async function handleEdit(id: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;

    try {
      setError(null);
      const updated = await apiEdit(id, trimmed);
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
    } catch (err: any) {
      console.error(err);
      setError("Error: failed to edit task");
    }
  }

  async function handleClearCompleted() {
    try {
      setError(null);
      const removed = await apiClearCompleted();
      if (removed > 0) {
        setTasks((prev) => prev.filter((t) => !t.done));
      }
    } catch (err: any) {
      console.error(err);
      setError("Error: failed to clear completed");
    }
  }

  function handleFilterChange(next: Filter) {
    setFilter(next);
  }

  const activeCount = tasks.filter((t) => !t.done).length;
  const completedCount = tasks.filter((t) => t.done).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex justify-center">
      <div className="w-full max-w-2xl px-4 py-8">
        {/* Header */}
        <header className="mb-6 flex items-baseline justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight">
            TaskPilot <span className="text-sky-400">· Full-stack</span>
          </h1>
          <div className="text-xs text-slate-400">
            API: <span className="text-sky-400">http://localhost:3000</span>
          </div>
        </header>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-md bg-red-900/40 border border-red-500 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Add form */}
        <form
          onSubmit={handleAdd}
          className="mb-4 flex gap-2 items-center"
        >
          <input
            className="flex-1 rounded-md bg-slate-900/80 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            placeholder="New task title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-sky-500 hover:bg-sky-600 text-sm font-semibold text-white transition"
          >
            Add
          </button>
        </form>

        {/* Filters + clear */}
        <div className="mb-4 flex items-center gap-2">
          <FilterButton
            active={filter === "all"}
            onClick={() => handleFilterChange("all")}
          >
            all
          </FilterButton>
          <FilterButton
            active={filter === "active"}
            onClick={() => handleFilterChange("active")}
          >
            active
          </FilterButton>
          <FilterButton
            active={filter === "completed"}
            onClick={() => handleFilterChange("completed")}
          >
            completed
          </FilterButton>

          <div className="flex-1" />

          <button
            type="button"
            onClick={handleClearCompleted}
            className="px-3 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-xs font-semibold text-slate-950 transition disabled:opacity-40"
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </div>

        {/* Info line */}
        <div className="mb-2 text-xs text-slate-400 flex justify-between">
          <span>{loading ? "Loading..." : `${tasks.length} tasks`}</span>
          <span>
            {activeCount} active · {completedCount} completed
          </span>
        </div>

        {/* Tasks list */}
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => handleToggle(task.id)}
              onDelete={() => handleDelete(task.id)}
              onEdit={(title) => handleEdit(task.id, title)}
            />
          ))}

          {tasks.length === 0 && !loading && (
            <div className="mt-8 text-center text-sm text-slate-500">
              No tasks yet — add your first one!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type TaskItemProps = {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: (title: string) => void;
};

function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === task.title) {
      setEditing(false);
      setDraft(task.title);
      return;
    }
    onEdit(trimmed);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2 rounded-md bg-slate-900/80 border border-slate-800 px-3 py-2">
      <input
        type="checkbox"
        checked={task.done}
        onChange={onToggle}
        className="h-4 w-4 accent-sky-500"
      />

      {editing ? (
        <input
          className="flex-1 bg-slate-900/80 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
            if (e.key === "Escape") {
              setEditing(false);
              setDraft(task.title);
            }
          }}
        />
      ) : (
        <div
          className={`flex-1 text-sm ${
            task.done
              ? "line-through text-slate-500"
              : "text-slate-100"
          }`}
          onDoubleClick={() => setEditing(true)}
        >
          {task.title}
        </div>
      )}

      <button
        type="button"
        onClick={() => setEditing(true)}
        className="px-2 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600 text-slate-50"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={onDelete}
        className="px-2 py-1 text-xs rounded bg-red-600 hover:bg-red-700 text-white"
      >
        Delete
      </button>
    </div>
  );
}

type FilterButtonProps = {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

function FilterButton({ active, onClick, children }: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
        active
          ? "bg-sky-500 text-white"
          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
      }`}
    >
      {children}
    </button>
  );
}

export default App;
