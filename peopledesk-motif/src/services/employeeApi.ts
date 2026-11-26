import type { Employee, EmployeeInput } from "../types";
import { normalizeEmployee, toApiEmployee } from "../types";

const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const RESOURCE = `${API_BASE}/employees`;

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers }
  });
  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function unwrap(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.employees)) return payload.employees;
  return [];
}

export const employeeApi = {
  async getAll(): Promise<Employee[]> {
    const payload = await request<any>(RESOURCE);
    return unwrap(payload).map(normalizeEmployee);
  },
  async create(employee: EmployeeInput): Promise<Employee> {
    const payload = await request<any>(RESOURCE, {
      method: "POST",
      body: JSON.stringify(toApiEmployee(employee))
    });
    return normalizeEmployee(payload?.data ?? payload?.employee ?? payload);
  },
  async update(id: Employee["id"], employee: EmployeeInput): Promise<Employee> {
    const payload = await request<any>(`${RESOURCE}/${id}`, {
      method: "PUT",
      body: JSON.stringify(toApiEmployee(employee))
    });
    return normalizeEmployee(payload?.data ?? payload?.employee ?? payload);
  },
  async remove(id: Employee["id"]): Promise<void> {
    await request<void>(`${RESOURCE}/${id}`, { method: "DELETE" });
  }
};
