import type { paths } from "./schema";

type TodoRead = paths["/todos/{todo_id}"]["get"]["responses"]["200"]["content"]["application/json"];
type TodoCreate = paths["/todos/"]["post"]["requestBody"]["content"]["application/json"];
type TodoUpdate = paths["/todos/{todo_id}"]["put"]["requestBody"]["content"]["application/json"];
type TodoList = paths["/todos/"]["get"]["responses"]["200"]["content"]["application/json"];
type TodoPage = paths["/todos/paged"]["get"]["responses"]["200"]["content"]["application/json"];

const BASE = import.meta.env.VITE_API_BASE_URL as string;

async function http<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || res.statusText);
  }
  return (await res.json()) as T;
}

export const TodosApi = {
  list(): Promise<TodoList> {
    return http<TodoList>(`${BASE}/todos/`);
  },
  listPaged(params: { limit?: number; completed?: boolean; after?: string | null } = {}): Promise<TodoPage> {
    const query = new URLSearchParams();
    if (params.limit) query.set("limit", String(params.limit));
    if (typeof params.completed === "boolean") query.set("completed", String(params.completed));
    if (params.after) query.set("after", params.after);
    const qs = query.toString();
    return http<TodoPage>(`${BASE}/todos/paged${qs ? `?${qs}` : ""}`);
  },
  get(id: string): Promise<TodoRead> {
    return http<TodoRead>(`${BASE}/todos/${id}`);
  },
  create(body: TodoCreate): Promise<TodoRead> {
    return http<TodoRead>(`${BASE}/todos/`, { method: "POST", body: JSON.stringify(body) });
  },
  update(id: string, body: TodoUpdate): Promise<TodoRead> {
    return http<TodoRead>(`${BASE}/todos/${id}`, { method: "PUT", body: JSON.stringify(body) });
  },
  remove(id: string): Promise<void> {
    return fetch(`${BASE}/todos/${id}`, { method: "DELETE" }).then(() => undefined);
  },
};


