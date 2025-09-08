import { useEffect, useMemo, useState } from "react";
import { TodosApi } from "../api/todos";

type Todo = Awaited<ReturnType<typeof TodosApi.list>>[number];

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [limit, setLimit] = useState<number>(10);
  const [completedFilter, setCompletedFilter] = useState<"all" | "completed" | "pending">("all");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>("");
  const [editDescription, setEditDescription] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const canSaveEdit = useMemo(() => editTitle.trim().length > 0 && !savingEdit, [editTitle, savingEdit]);

  const canSubmit = useMemo(() => title.trim().length > 0 && !submitting, [title, submitting]);

  async function fetchFirstPage() {
    setLoading(true);
    setError(null);
    try {
      const params: { limit?: number; completed?: boolean; after?: string | null } = { limit };
      if (completedFilter !== "all") params.completed = completedFilter === "completed";
      const page = await TodosApi.listPaged(params);
      setTodos(page.items as unknown as Todo[]);
      setNextCursor((page as any).next_cursor ?? null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    if (!nextCursor) return;
    try {
      const params: { limit?: number; completed?: boolean; after?: string | null } = { limit, after: nextCursor };
      if (completedFilter !== "all") params.completed = completedFilter === "completed";
      const page = await TodosApi.listPaged(params);
      setTodos((prev) => ([...(prev || []), ...(page.items as unknown as Todo[])]));
      setNextCursor((page as any).next_cursor ?? null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load more";
      setError(msg);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await fetchFirstPage();
    })();
    return () => {
      cancelled = true; // reserved for potential aborts
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, completedFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      setSubmitting(true);
      const created = await TodosApi.create({ title: title.trim(), description: description || null, completed: false });
      setTitle("");
      setDescription("");
      // Insert only if it matches current filter view; otherwise keep list as is
      const matchesFilter =
        completedFilter === "all" || (completedFilter === "completed" ? (created as any).completed : !(created as any).completed);
      setTodos((prev) => (matchesFilter ? (prev ? [created as unknown as Todo, ...prev] : [created as unknown as Todo]) : prev));
      // No multi-list behavior; keep single list view
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(id: string, current: boolean) {
    try {
      setBusyId(id);
      // Optimistic update
      setTodos((prev) => prev?.map((t) => (t.id === id ? { ...t, completed: !current } : t)) || null);
      await TodosApi.update(id, { completed: !current });
    } catch (err) {
      // Revert by refetching minimal
      try {
        const fresh = await TodosApi.get(id);
        setTodos((prev) => prev?.map((t) => (t.id === id ? (fresh as unknown as Todo) : t)) || null);
      } catch {}
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm("Delete this todo?");
    if (!confirmed) return;
    try {
      setBusyId(id);
      // Optimistic remove
      setTodos((prev) => prev?.filter((t) => t.id !== id) || null);
      await TodosApi.remove(id);
    } catch (err) {
      setError("Failed to delete. Please retry.");
      // Fallback: refetch list
      try {
        const list = await TodosApi.list();
        setTodos(list as unknown as Todo[]);
      } catch {}
    } finally {
      setBusyId(null);
    }
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id as unknown as string);
    setEditTitle(todo.title as unknown as string);
    setEditDescription((todo as any).description || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
  }

  async function saveEdit(id: string) {
    try {
      if (!editTitle.trim()) return;
      setSavingEdit(true);
      const updated = await TodosApi.update(id, {
        title: editTitle.trim(),
        description: editDescription || null,
      } as any);
      setTodos((prev) => prev?.map((t) => (t.id === id ? (updated as unknown as Todo) : t)) || null);
      cancelEdit();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save edits");
    } finally {
      setSavingEdit(false);
    }
  }

  const visibleTodos = useMemo(() => todos || [], [todos]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-start gap-6">
          <main className="flex-1">
            <div className="mb-4">
              <h1 className="text-2xl font-semibold text-slate-800">Todos</h1>
              <p className="text-slate-500">Create, filter and manage your tasks.</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Completed</label>
          <select
            value={completedFilter}
            onChange={(e) => setCompletedFilter(e.target.value as any)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Limit</label>
          <select
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value, 10))}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <button
          onClick={fetchFirstPage}
          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Refresh
        </button>
      </div>

      <form onSubmit={handleCreate} className="mb-6 space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Title</label>
          <input
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Buy milk"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Description (optional)</label>
          <input
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="2L, whole milk"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={!canSubmit}
            className={`inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${!canSubmit ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"}`}
          >
            {submitting ? "Creating..." : "Create"}
          </button>
        </div>
      </form>

      {loading && <p className="text-slate-500">Loading...</p>}
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">Error: {error}</div>
      )}
      {!loading && !error && (
        <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md overflow-hidden bg-white">
          {visibleTodos && visibleTodos.length > 0 ? (
            visibleTodos.map((t) => (
              <li key={t.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                {editingId === (t.id as unknown as string) ? (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="grid gap-2">
                        <input
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Title"
                        />
                        {editTitle.trim().length === 0 && (
                          <p className="text-xs text-amber-700">Title is required</p>
                        )}
                        <input
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Description (optional)"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => saveEdit(t.id as unknown as string)}
                        disabled={!canSaveEdit}
                        className="inline-flex items-center rounded-md px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {savingEdit ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={cancelEdit}
                        disabled={savingEdit}
                        className="inline-flex items-center rounded-md px-3 py-1.5 text-sm border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate flex items-center gap-2">
                        {t.title}
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${t.completed ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-800"}`}>
                          {t.completed ? "Completed" : "Pending"}
                        </span>
                      </p>
                      {t.description ? (
                        <p className="text-sm text-slate-500 truncate">{t.description}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(t)}
                        className="inline-flex items-center rounded-md px-3 py-1.5 text-sm border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleToggle(t.id as unknown as string, t.completed)}
                        disabled={busyId === t.id}
                        className={`inline-flex items-center rounded-md px-3 py-1.5 text-sm border shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${t.completed ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-50" : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700"}`}
                      >
                        {busyId === t.id ? "Saving..." : t.completed ? "Mark pending" : "Mark done"}
                      </button>
                      <button
                        onClick={() => handleDelete(t.id as unknown as string)}
                        disabled={busyId === t.id}
                        className="inline-flex items-center rounded-md px-3 py-1.5 text-sm border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        {busyId === t.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          ) : (
            <li className="p-10 text-center text-slate-500">No todos yet. Create your first one above.</li>
          )}
        </ul>
      )}

      {!loading && !error && (
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-slate-500">Showing {todos?.length || 0} items</div>
          <button
            onClick={loadMore}
            disabled={!nextCursor}
            className={`inline-flex items-center rounded-md px-4 py-2 text-sm border shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${nextCursor ? "bg-white hover:bg-slate-50 border-slate-300 text-slate-700" : "bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200"}`}
          >
            {nextCursor ? "Load more" : "No more"}
          </button>
        </div>
      )}
            </div>
        </main>
      </div>
    </div>
    </div>
  );
}


